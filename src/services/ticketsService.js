import {
  addDoc,
  collection,
  doc,
  documentId,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
  Timestamp,
  where,
} from 'firebase/firestore'
import { db } from '../config/firebase'

const TICKETS = 'tickets'
const CLIENTS = 'clients'
const POOLS = 'pools'
const APPOINTMENTS = 'appointments'
const USERS = 'users'
const POOL_READINGS = 'pool_readings'
const SETTINGS = 'settings'
const ALERT_THRESHOLDS = 'alert_thresholds'
const OPEN_STATUSES = ['pending', 'in_analysis']
const TICKET_CATEGORIES = ['quote', 'breakdown', 'maintenance']
const MAX_IN_VALUES = 30

export const TICKETS_PAGE_SIZE = 20
export const CLIENTS_PAGE_SIZE = 20
export const TICKET_APPOINTMENTS_PAGE_SIZE = 5

function normalize(snapshot) {
  return { id: snapshot.id, ...snapshot.data() }
}

function queueConstraints({ category = 'all', sla = 'all', slaCutoffs } = {}) {
  const constraints = [where('status', 'in', OPEN_STATUSES)]
  if (category !== 'all') constraints.push(where('category', '==', category))

  const { criticalBefore, attentionBefore } = timestampCutoffs(slaCutoffs)
  if (sla === 'critical') constraints.push(where('created_at', '<=', criticalBefore))
  if (sla === 'attention') {
    constraints.push(
      where('created_at', '>', criticalBefore),
      where('created_at', '<=', attentionBefore),
    )
  }
  if (sla === 'regular') constraints.push(where('created_at', '>', attentionBefore))

  return constraints
}

function timestampCutoffs(slaCutoffs) {
  if (!Number.isFinite(slaCutoffs?.criticalBefore) || !Number.isFinite(slaCutoffs?.attentionBefore)) {
    throw new Error('Os limites de SLA não foram fornecidos.')
  }
  return {
    criticalBefore: Timestamp.fromMillis(slaCutoffs.criticalBefore),
    attentionBefore: Timestamp.fromMillis(slaCutoffs.attentionBefore),
  }
}

async function fetchDocumentsByIds(collectionName, ids) {
  const uniqueIds = [...new Set(ids.filter(Boolean))]
  const chunks = []
  for (let index = 0; index < uniqueIds.length; index += MAX_IN_VALUES) {
    chunks.push(uniqueIds.slice(index, index + MAX_IN_VALUES))
  }

  const snapshots = await Promise.all(
    chunks.map((chunk) =>
      getDocs(query(collection(db, collectionName), where(documentId(), 'in', chunk))),
    ),
  )
  return snapshots.flatMap((snapshot) => snapshot.docs.map(normalize))
}

async function attachReferences(tickets) {
  if (tickets.length === 0) return []

  const [clients, pools] = await Promise.all([
    fetchDocumentsByIds(CLIENTS, tickets.map((ticket) => ticket.client_id)),
    fetchDocumentsByIds(POOLS, tickets.map((ticket) => ticket.pool_id)),
  ])
  const clientsById = new Map(clients.map((client) => [client.id, client]))
  const poolsById = new Map(pools.map((pool) => [pool.id, pool]))

  return tickets.map((ticket) => ({
    ...ticket,
    client: clientsById.get(ticket.client_id) ?? null,
    pool: poolsById.get(ticket.pool_id) ?? null,
  }))
}

export async function listTicketsPage({
  category = 'all',
  sla = 'all',
  cursor = null,
  slaCutoffs,
} = {}) {
  const constraints = queueConstraints({ category, sla, slaCutoffs })
  constraints.push(orderBy('created_at', 'asc'))
  if (cursor) constraints.push(startAfter(cursor))
  constraints.push(limit(TICKETS_PAGE_SIZE))

  const snapshot = await getDocs(query(collection(db, TICKETS), ...constraints))
  const documents = snapshot.docs

  return {
    items: await attachReferences(documents.map(normalize)),
    cursor: documents.length > 0 ? documents[documents.length - 1] : cursor,
    hasMore: documents.length === TICKETS_PAGE_SIZE,
  }
}

export async function getTicketById(ticketId) {
  const snapshot = await getDoc(doc(db, TICKETS, ticketId))
  if (!snapshot.exists()) return null
  const [ticket] = await attachReferences([normalize(snapshot)])
  return ticket
}

async function getLatestPoolReading(poolId) {
  const snapshot = await getDocs(
    query(
      collection(db, POOL_READINGS),
      where('pool_id', '==', poolId),
      orderBy('timestamp', 'desc'),
      limit(1),
    ),
  )

  return snapshot.empty ? null : normalize(snapshot.docs[0])
}

async function getAlertThresholds() {
  const snapshot = await getDoc(doc(db, SETTINGS, ALERT_THRESHOLDS))
  return snapshot.exists() ? normalize(snapshot) : null
}

async function countActivePools(clientId) {
  if (!clientId) return 0
  const result = await getCountFromServer(
    query(
      collection(db, POOLS),
      where('client_id', '==', clientId),
      where('is_active', '==', true),
    ),
  )
  return result.data().count
}

export async function listTicketAppointmentsPage(poolId, cursor = null) {
  if (!poolId) return { items: [], cursor: null, hasMore: false }

  const constraints = [
    where('pool_id', '==', poolId),
    where('status', '==', 'completed'),
    orderBy('date', 'desc'),
  ]
  if (cursor) constraints.push(startAfter(cursor))
  constraints.push(limit(TICKET_APPOINTMENTS_PAGE_SIZE))

  const snapshot = await getDocs(query(collection(db, APPOINTMENTS), ...constraints))
  const documents = snapshot.docs
  return {
    items: documents.map(normalize),
    cursor: documents.length > 0 ? documents[documents.length - 1] : cursor,
    hasMore: documents.length === TICKET_APPOINTMENTS_PAGE_SIZE,
  }
}

export async function getTicketDetail(ticketId) {
  const snapshot = await getDoc(doc(db, TICKETS, ticketId))
  if (!snapshot.exists()) return null

  const sourceTicket = normalize(snapshot)
  const [tickets, reading, alertThresholds, appointmentsPage, activePoolCount, visit, diagnosedByName] = await Promise.all([
    attachReferences([sourceTicket]),
    sourceTicket.pool_id ? getLatestPoolReading(sourceTicket.pool_id) : null,
    getAlertThresholds(),
    listTicketAppointmentsPage(sourceTicket.pool_id),
    countActivePools(sourceTicket.client_id),
    getTicketVisit(sourceTicket.appointment_id),
    getUserName(sourceTicket.diagnosis?.diagnosed_by),
  ])
  const [ticket] = tickets

  return {
    ...ticket,
    poolReading: reading,
    alertThresholds,
    appointments: appointmentsPage.items,
    appointmentsCursor: appointmentsPage.cursor,
    appointmentsHasMore: appointmentsPage.hasMore,
    activePoolCount,
    visit,
    diagnosedByName,
  }
}

/** Nome do técnico que fez o diagnóstico (D-20); 1 leitura, só quando há diagnóstico. */
async function getUserName(uid) {
  if (!uid) return null
  const snapshot = await getDoc(doc(db, USERS, uid))
  return snapshot.exists() ? (snapshot.data().name ?? null) : null
}

/** Visita mais recente marcada a partir do pedido (`tickets.appointment_id`), com o nome do colaborador. */
async function getTicketVisit(appointmentId) {
  if (!appointmentId) return null
  const snapshot = await getDoc(doc(db, APPOINTMENTS, appointmentId))
  if (!snapshot.exists()) return null
  const visit = normalize(snapshot)
  const tech = visit.tech_id ? await getDoc(doc(db, USERS, visit.tech_id)) : null
  return { ...visit, techName: tech?.exists() ? tech.data().name ?? null : null }
}

async function countQueue(constraints = []) {
  const result = await getCountFromServer(query(collection(db, TICKETS), ...constraints))
  return result.data().count
}

export async function getTicketQueueStats(slaCutoffs) {
  const base = [where('status', 'in', OPEN_STATUSES)]
  const { criticalBefore, attentionBefore } = timestampCutoffs(slaCutoffs)

  const counts = await Promise.all([
    countQueue(base),
    ...TICKET_CATEGORIES.map((category) =>
      countQueue([...base, where('category', '==', category)]),
    ),
    countQueue([...base, where('created_at', '<=', criticalBefore)]),
    countQueue([
      ...base,
      where('created_at', '>', criticalBefore),
      where('created_at', '<=', attentionBefore),
    ]),
    countQueue([...base, where('created_at', '>', attentionBefore)]),
  ])

  return {
    open: counts[0],
    categories: {
      quote: counts[1],
      breakdown: counts[2],
      maintenance: counts[3],
    },
    sla: {
      critical: counts[4],
      attention: counts[5],
      regular: counts[6],
    },
  }
}

export async function listRecentRespondedTickets() {
  const snapshot = await getDocs(
    query(
      collection(db, TICKETS),
      where('status', '==', 'responded'),
      orderBy('responded_at', 'desc'),
      limit(TICKETS_PAGE_SIZE),
    ),
  )

  return snapshot.docs.map(normalize)
}

export async function listActiveClientsPage(cursor = null) {
  const constraints = [where('is_active', '==', true), orderBy(documentId(), 'asc')]
  if (cursor) constraints.push(startAfter(cursor))
  constraints.push(limit(CLIENTS_PAGE_SIZE))

  const snapshot = await getDocs(query(collection(db, CLIENTS), ...constraints))
  const documents = snapshot.docs
  return {
    items: documents.map(normalize),
    cursor: documents.length > 0 ? documents[documents.length - 1] : cursor,
    hasMore: documents.length === CLIENTS_PAGE_SIZE,
  }
}

export async function listPoolsByClient(clientId) {
  const snapshot = await getDocs(query(collection(db, POOLS), where('client_id', '==', clientId)))
  return snapshot.docs.map(normalize).filter((pool) => pool.is_active !== false)
}

export async function createTicket(payload) {
  const reference = await addDoc(collection(db, TICKETS), {
    ...payload,
    status: 'pending',
    priority: 'normal',
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  })

  return getTicketById(reference.id)
}

export async function updateTicketStatus(ticketId, status, responseMessage = '') {
  if (!['in_analysis', 'responded'].includes(status)) {
    throw new Error('Estado de ticket inválido.')
  }

  const expectedStatus = status === 'in_analysis' ? 'pending' : 'in_analysis'
  const update = { status, updated_at: serverTimestamp() }
  if (status === 'responded') {
    const message = responseMessage.trim()
    if (!message) throw new Error('A resposta ao cliente é obrigatória.')
    update.response_message = message
    update.responded_at = serverTimestamp()
  }

  const ticketRef = doc(db, TICKETS, ticketId)
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ticketRef)
    if (!snapshot.exists()) {
      const error = new Error('Pedido não encontrado.')
      error.code = 'ticket/not-found'
      throw error
    }

    if (snapshot.data().status !== expectedStatus) {
      const error = new Error('O estado do pedido foi alterado noutra sessão.')
      error.code = 'ticket/invalid-transition'
      throw error
    }

    transaction.update(ticketRef, update)
  })

  return getTicketById(ticketId)
}

// Orçamento técnico de uma avaria (D-20, passos 4 a 7). Cada passo só avança a partir do estado esperado.
const QUOTE_STAGES = {
  sent_to_client: { from: ['ready'], timestampField: 'quote_sent_at' },
  accepted: { from: ['sent_to_client'], timestampField: 'quote_decided_at' },
  rejected: { from: ['sent_to_client'], timestampField: 'quote_decided_at' },
  paid: { from: ['accepted'] },
}

function invalidQuoteTransition() {
  const error = new Error('O orçamento foi alterado noutra sessão.')
  error.code = 'ticket/invalid-transition'
  return error
}

/** Lê o ticket numa transação e confirma que é uma avaria aberta num dos estados esperados do orçamento. */
async function readQuoteTicket(transaction, ticketRef, expectedStatuses) {
  const snapshot = await transaction.get(ticketRef)
  if (!snapshot.exists()) {
    const error = new Error('Pedido não encontrado.')
    error.code = 'ticket/not-found'
    throw error
  }
  const data = snapshot.data()
  if (
    data.category !== 'breakdown' ||
    data.status === 'responded' ||
    !expectedStatuses.includes(data.quote_status)
  ) {
    throw invalidQuoteTransition()
  }
  return data
}

// Uma data (AAAA-MM-DD) fica às 12:00 UTC, para continuar no mesmo dia quando mostrada em Lisboa.
function dateKeyToTimestamp(dateKey) {
  return Timestamp.fromDate(new Date(`${dateKey}T12:00:00Z`))
}

/**
 * Passo 4: preços do fornecedor (com IVA) das linhas sem preço tabelado e a previsão de entrega.
 * As linhas continuam `unpriced` (o preço veio do fornecedor); as do técnico não mudam.
 * Com todas as linhas com preço, o orçamento fica `ready`.
 */
export async function completeSupplierPrices(ticketId, { prices, delivery_estimate: deliveryEstimate }) {
  const ticketRef = doc(db, TICKETS, ticketId)
  await runTransaction(db, async (transaction) => {
    const data = await readQuoteTicket(transaction, ticketRef, ['awaiting_supplier_prices', 'ready'])
    const items = Array.isArray(data.quote_items) ? data.quote_items : []
    const priceByIndex = new Map(prices.map((price) => [price.index, price.unit_price]))
    const updatedItems = items.map((item, index) => {
      if (!priceByIndex.has(index)) return item
      if (item?.kind !== 'unpriced') throw invalidQuoteTransition()
      return { ...item, unit_price: priceByIndex.get(index) }
    })
    const missing = updatedItems.some(
      (item) => item?.kind === 'unpriced' && !Number.isFinite(Number(item.unit_price ?? NaN)),
    )
    if (missing) {
      const error = new Error('Faltam preços do fornecedor.')
      error.code = 'quote/missing-prices'
      throw error
    }
    transaction.update(ticketRef, {
      quote_items: updatedItems,
      delivery_estimate: deliveryEstimate ? dateKeyToTimestamp(deliveryEstimate) : null,
      quote_status: 'ready',
      updated_at: serverTimestamp(),
    })
  })
  return getTicketById(ticketId)
}

/**
 * Passos 5 a 7: enviado ao cliente, aceite ou recusado, e pago. A recusa fecha o pedido (`responded`) com a
 * nota do backoffice; o pagamento guarda a data em que foi recebido (fora das apps, D-19).
 */
export async function updateQuoteStage(ticketId, stage, { note = '', paidDate = null } = {}) {
  const config = QUOTE_STAGES[stage]
  if (!config) throw new Error('Etapa de orçamento inválida.')

  const update = { quote_status: stage, updated_at: serverTimestamp() }
  if (config.timestampField) update[config.timestampField] = serverTimestamp()
  if (stage === 'rejected') {
    const message = note.trim()
    if (!message) throw new Error('Indique o motivo da recusa.')
    update.status = 'responded'
    update.response_message = message
    update.responded_at = serverTimestamp()
  }
  if (stage === 'paid') {
    if (!paidDate) throw new Error('Indique a data do pagamento.')
    update.paid_at = dateKeyToTimestamp(paidDate)
  }

  const ticketRef = doc(db, TICKETS, ticketId)
  await runTransaction(db, async (transaction) => {
    await readQuoteTicket(transaction, ticketRef, config.from)
    transaction.update(ticketRef, update)
  })
  return getTicketById(ticketId)
}
