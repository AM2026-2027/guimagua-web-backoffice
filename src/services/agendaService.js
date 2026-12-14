import {
  Timestamp,
  collection,
  doc,
  documentId,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  startAfter,
  where,
} from 'firebase/firestore'
import { db } from '../config/firebase'
import { getLisbonDayRange } from '../features/agenda/utils/date'

const APPOINTMENTS = 'appointments'
const USERS = 'users'
const SERVICES = 'services'
const POOLS = 'pools'
const CLIENTS = 'clients'
const POOL_READINGS = 'pool_readings'
const SETTINGS = 'settings'
const CONSUMABLES = 'consumables'
const TICKETS = 'tickets'
const IN_QUERY_MAX = 30
const CLIENT_SEARCH_LIMIT = 10

/** Erro lançado quando o agendamento já não está `scheduled` (ex.: cancelado noutro separador). */
export const APPOINTMENT_NOT_SCHEDULED = 'agenda/not-scheduled'
/** Erro lançado quando o pedido de origem já não existe (ex.: apagado noutra sessão). */
export const TICKET_NOT_FOUND = 'agenda/ticket-not-found'
const AGENDA_RANGE_PAGE_SIZE = 500
export const AGENDA_RANGE_MAX_RESULTS = 2000

function normalize(snapshot) {
  return { id: snapshot.id, ...snapshot.data() }
}

async function getDocumentsByIds(collectionName, ids) {
  const uniqueIds = [...new Set(ids.filter(Boolean))]
  const chunks = []
  for (let index = 0; index < uniqueIds.length; index += IN_QUERY_MAX) {
    chunks.push(uniqueIds.slice(index, index + IN_QUERY_MAX))
  }
  const snapshots = await Promise.all(
    chunks.map((chunk) =>
      getDocs(query(collection(db, collectionName), where(documentId(), 'in', chunk))),
    ),
  )
  return snapshots.flatMap((snapshot) => snapshot.docs.map(normalize))
}

export function subscribeAppointmentsForDay(dateKey, onItems, onError) {
  const { start, end } = getLisbonDayRange(dateKey)
  const appointmentsQuery = query(
    collection(db, APPOINTMENTS),
    where('date', '>=', Timestamp.fromDate(start)),
    where('date', '<', Timestamp.fromDate(end)),
    orderBy('date'),
  )

  return onSnapshot(
    appointmentsQuery,
    (snapshot) => onItems(snapshot.docs.map(normalize)),
    onError,
  )
}

async function listAgendaAppointmentsRangePage({ start, end, cursor = null, pageSize }) {
  const constraints = [
    where('date', '>=', Timestamp.fromDate(start)),
    where('date', '<', Timestamp.fromDate(end)),
    orderBy('date'),
  ]
  if (cursor) constraints.push(startAfter(cursor))
  constraints.push(limit(pageSize))

  const snapshot = await getDocs(query(collection(db, APPOINTMENTS), ...constraints))
  return {
    items: snapshot.docs.map(normalize),
    cursor: snapshot.docs.at(-1) ?? cursor,
  }
}

export async function listAgendaAppointmentsInRange({ start, end, isCancelled = () => false }) {
  const items = []
  let cursor = null
  let hasMore = true

  while (hasMore && items.length < AGENDA_RANGE_MAX_RESULTS) {
    const pageSize = Math.min(
      AGENDA_RANGE_PAGE_SIZE,
      AGENDA_RANGE_MAX_RESULTS - items.length,
    )
    const page = await listAgendaAppointmentsRangePage({ start, end, cursor, pageSize })
    if (isCancelled()) return { items: [], overflow: false, cancelled: true }

    items.push(...page.items)
    cursor = page.cursor
    hasMore = page.items.length === pageSize
  }

  if (hasMore && items.length === AGENDA_RANGE_MAX_RESULTS) {
    const overflow = await listAgendaAppointmentsRangePage({
      start,
      end,
      cursor,
      pageSize: 1,
    })
    if (isCancelled()) return { items: [], overflow: false, cancelled: true }
    if (overflow.items.length > 0) return { items: [], overflow: true, cancelled: false }
  }

  return { items, overflow: false, cancelled: false }
}

export async function listAgendaStaff() {
  const snapshot = await getDocs(
    query(collection(db, USERS), where('role', 'in', ['technician', 'commercial'])),
  )
  return snapshot.docs.map(normalize)
}

export async function listAgendaServices() {
  const snapshot = await getDocs(collection(db, SERVICES))
  return snapshot.docs.map(normalize)
}

export function listPoolsByIds(ids) {
  return getDocumentsByIds(POOLS, ids)
}

export function listClientsByIds(ids) {
  return getDocumentsByIds(CLIENTS, ids)
}

export async function getLatestPoolReading(poolId) {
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

export async function getAlertThresholds() {
  const snapshot = await getDoc(doc(db, SETTINGS, 'alert_thresholds'))
  return snapshot.exists() ? normalize(snapshot) : null
}

// ---------------------------------------------------------------------------
// Novo agendamento, reagendamento e cancelamento (RF-WEB04, D-10)
// ---------------------------------------------------------------------------

/**
 * Pesquisa de clientes por prefixo: em `email` se o termo tiver "@", senão em `name_lower`
 * (minúsculas sem acentos, preenchido pelo módulo clients). O termo chega já normalizado.
 * Os clientes criados sem `name_lower` (ex.: pela App Cliente) só aparecem na pesquisa por email.
 */
export async function searchAgendaClients(term) {
  const field = term.includes('@') ? 'email' : 'name_lower'
  const snapshot = await getDocs(
    query(
      collection(db, CLIENTS),
      where(field, '>=', term),
      where(field, '<=', `${term}`),
      orderBy(field),
      limit(CLIENT_SEARCH_LIMIT),
    ),
  )
  return snapshot.docs.map(normalize)
}

export async function listPoolsByClient(clientId) {
  const snapshot = await getDocs(query(collection(db, POOLS), where('client_id', '==', clientId)))
  return snapshot.docs.map(normalize)
}

export function getConsumablesByIds(ids) {
  return getDocumentsByIds(CONSUMABLES, ids)
}

/**
 * Agendamentos com início em [start, end). Só usa o intervalo em `date` (índice simples, sem índice
 * composto); o filtro por colaborador e estado é feito no cliente, porque um dia tem poucos agendamentos.
 */
export async function listAppointmentsInRange(start, end) {
  const snapshot = await getDocs(
    query(
      collection(db, APPOINTMENTS),
      where('date', '>=', Timestamp.fromDate(start)),
      where('date', '<', Timestamp.fromDate(end)),
      orderBy('date'),
    ),
  )
  return snapshot.docs.map(normalize)
}

/**
 * Lê os consumíveis dentro da transação e devolve só os que existem: um `update` num documento
 * inexistente faria falhar a transação inteira e impediria o agendamento.
 */
async function readExistingConsumables(transaction, deltas) {
  const refs = deltas.map((item) => doc(db, CONSUMABLES, item.consumable_id))
  const snapshots = await Promise.all(refs.map((ref) => transaction.get(ref)))
  return deltas
    .map((item, index) => ({ ...item, ref: refs[index], exists: snapshots[index].exists() }))
    .filter((item) => item.exists)
}

/**
 * Cria o agendamento e reserva o stock projetado (D-10) numa só transação: ou fica tudo gravado, ou nada.
 * `consumableDeltas`: `{ consumable_id, quantity }[]` (os `base_consumables` do serviço);
 * cada `projected_stock` desce `quantity` com `increment`, para não perder escritas em simultâneo.
 * Os campos que a App preenche ficam com valores vazios, para a App não encontrar campos em falta.
 */
// Data e hora da reparação na resposta do pedido (Lisboa, PT-PT).
const REPAIR_DATE = new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', day: '2-digit', month: '2-digit', year: 'numeric' })
const REPAIR_TIME = new Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon', hour: '2-digit', minute: '2-digit' })

export async function createAppointment(payload, consumableDeltas = []) {
  const appointmentRef = doc(collection(db, APPOINTMENTS))
  const ticketRef = payload.ticket_id ? doc(db, TICKETS, payload.ticket_id) : null
  await runTransaction(db, async (transaction) => {
    // Numa transação, todas as leituras vêm antes das escritas.
    const ticketSnapshot = ticketRef ? await transaction.get(ticketRef) : null
    const consumables = await readExistingConsumables(transaction, consumableDeltas)
    if (ticketRef && !ticketSnapshot.exists()) {
      const error = new Error('O pedido de origem já não existe.')
      error.code = TICKET_NOT_FOUND
      throw error
    }
    transaction.set(appointmentRef, {
      ...payload,
      date: Timestamp.fromDate(payload.date),
      end_date: Timestamp.fromDate(payload.end_date),
      status: 'scheduled',
      checkin_timestamp: null,
      checklist_results: {},
      anomaly_reported: false,
      photo_paths: [],
      report_pdf_path: null,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    })
    consumables.forEach((item) => {
      transaction.update(item.ref, {
        projected_stock: increment(-item.quantity),
        updated_at: serverTimestamp(),
      })
    })
    if (ticketRef) {
      // D-20, passo 2: o pedido guarda a visita mais recente marcada a partir dele. Marcar a visita já é
      // triagem, por isso um pedido pendente passa a "em análise"; o `quote_status` não muda.
      const ticketData = ticketSnapshot.data()
      const ticketUpdate = { appointment_id: appointmentRef.id, updated_at: serverTimestamp() }
      if (ticketData.category === 'breakdown' && ticketData.quote_status === 'paid') {
        // D-20, passo 8: a reparação marcada fecha o pedido, com a data da visita como resposta.
        ticketUpdate.quote_status = 'repair_scheduled'
        ticketUpdate.status = 'responded'
        ticketUpdate.responded_at = serverTimestamp()
        ticketUpdate.response_message = `Reparação marcada para ${REPAIR_DATE.format(payload.date)} às ${REPAIR_TIME.format(payload.date)}.`
      } else if (ticketData.status === 'pending') {
        ticketUpdate.status = 'in_analysis'
      }
      transaction.update(ticketRef, ticketUpdate)
    }
  })
  return appointmentRef.id
}

/**
 * Pedido de origem de um agendamento novo (D-20, passo 2), com o cliente e a piscina que o formulário fixa.
 * Devolve `null` se o pedido não existir.
 */
export async function getTicketForScheduling(ticketId) {
  const snapshot = await getDoc(doc(db, TICKETS, ticketId))
  if (!snapshot.exists()) return null
  const ticket = normalize(snapshot)
  const [client, pool] = await Promise.all([
    ticket.client_id ? getDoc(doc(db, CLIENTS, ticket.client_id)) : null,
    ticket.pool_id ? getDoc(doc(db, POOLS, ticket.pool_id)) : null,
  ])
  return {
    ...ticket,
    client: client?.exists() ? normalize(client) : null,
    pool: pool?.exists() ? normalize(pool) : null,
  }
}

/**
 * Reagenda (data, hora, colaborador, notas). O serviço e a piscina não mudam, por isso o stock reservado
 * também não. Só é permitido enquanto o agendamento estiver `scheduled`.
 */
export async function rescheduleAppointment(id, payload) {
  const appointmentRef = doc(db, APPOINTMENTS, id)
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(appointmentRef)
    if (!snapshot.exists() || snapshot.data().status !== 'scheduled') {
      const error = new Error('O agendamento já não está agendado.')
      error.code = APPOINTMENT_NOT_SCHEDULED
      throw error
    }
    transaction.update(appointmentRef, {
      ...payload,
      date: Timestamp.fromDate(payload.date),
      end_date: Timestamp.fromDate(payload.end_date),
      updated_at: serverTimestamp(),
    })
  })
}

/**
 * Cancela e devolve o stock projetado reservado (D-10). A transação confirma primeiro que o estado ainda é
 * `scheduled`: um segundo cancelamento (ou um já iniciado pela App) não devolve o stock outra vez.
 */
export async function cancelAppointment(id, consumableDeltas = []) {
  const appointmentRef = doc(db, APPOINTMENTS, id)
  await runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(appointmentRef)
    const consumables = await readExistingConsumables(transaction, consumableDeltas)
    if (!snapshot.exists() || snapshot.data().status !== 'scheduled') {
      const error = new Error('O agendamento já não está agendado.')
      error.code = APPOINTMENT_NOT_SCHEDULED
      throw error
    }
    transaction.update(appointmentRef, { status: 'cancelled', updated_at: serverTimestamp() })
    consumables.forEach((item) => {
      transaction.update(item.ref, {
        projected_stock: increment(item.quantity),
        updated_at: serverTimestamp(),
      })
    })
  })
}
