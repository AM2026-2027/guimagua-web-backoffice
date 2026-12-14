import { toDate } from './labels'

/**
 * Orçamento técnico de uma avaria (D-20). Funções puras: recebem o ticket e devolvem rótulos, totais,
 * a etapa atual e a próxima ação do backoffice. Todos os preços são com IVA incluído.
 */

export const QUOTE_STATUS_LABELS = {
  awaiting_diagnosis: 'À espera de diagnóstico',
  not_confirmed: 'Avaria não confirmada',
  awaiting_supplier_prices: 'À espera de preços do fornecedor',
  ready: 'Orçamento pronto',
  sent_to_client: 'Enviado ao cliente',
  accepted: 'Aceite pelo cliente',
  rejected: 'Recusado pelo cliente',
  paid: 'Pago',
  repair_scheduled: 'Reparação marcada',
}

const QUOTE_ITEM_KIND_LABELS = {
  part: 'Peça',
  service: 'Serviço',
  labour: 'Mão de obra',
  unpriced: 'Preço do fornecedor',
}

/** Etapas do orçamento depois do diagnóstico, até à reparação marcada ou à recusa (passos 4 a 8). */
const IN_PROGRESS_STATUSES = ['awaiting_supplier_prices', 'ready', 'sent_to_client', 'accepted', 'paid']

/** Etapas do cartão de progresso do orçamento. */
export const QUOTE_STEPS = [
  { key: 'diagnosis', label: 'Diagnóstico' },
  { key: 'prices', label: 'Preços' },
  { key: 'sent', label: 'Enviado ao cliente' },
  { key: 'decision', label: 'Decisão do cliente' },
  { key: 'payment', label: 'Pagamento' },
  { key: 'repair', label: 'Reparação' },
]

// Índice da etapa atual de cada estado; as anteriores estão concluídas.
const CURRENT_STEP = {
  awaiting_supplier_prices: 1,
  ready: 2,
  sent_to_client: 3,
  accepted: 4,
  rejected: 3,
  paid: 5,
  repair_scheduled: 6,
}

const EURO = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' })

const LISBON_DATE_KEY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Lisbon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
// Preço em euros com até duas casas decimais; aceita vírgula ou ponto.
const PRICE_PATTERN = /^\d+([.,]\d{1,2})?$/
const MAX_PRICE = 1_000_000

export function formatEuro(value) {
  return Number.isFinite(value) ? EURO.format(value) : '—'
}

/** Estado do orçamento; numa avaria sem valor (tickets antigos) conta como à espera de diagnóstico. */
export function quoteStatusOf(ticket) {
  if (ticket?.category !== 'breakdown') return null
  return ticket.quote_status ?? 'awaiting_diagnosis'
}

export function quoteStatusLabel(value) {
  return QUOTE_STATUS_LABELS[value] ?? value ?? '—'
}

/** Linha de um artigo sem preço tabelado que ainda não tem preço do fornecedor. */
export function isMissingPrice(item) {
  return item.kind === 'unpriced' && item.unitPrice === null
}

export function quoteItemKindLabel(item) {
  if (isMissingPrice(item)) return 'Sem preço'
  return QUOTE_ITEM_KIND_LABELS[item.kind] ?? 'Outro'
}

/**
 * Linhas do orçamento com a posição original (`index`), quantidade e preço como números.
 * Entradas que não sejam objetos são ignoradas, para um documento estragado não partir o ecrã.
 */
export function getQuoteItems(ticket) {
  const raw = Array.isArray(ticket?.quote_items) ? ticket.quote_items : []
  return raw
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const quantity = Number(item.quantity)
      const unitPrice = Number(item.unit_price)
      return {
        index,
        kind: item.kind ?? 'unpriced',
        description: String(item.description ?? '').trim() || 'Sem descrição',
        quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
        unitPrice: item.unit_price !== undefined && item.unit_price !== null && Number.isFinite(unitPrice) ? unitPrice : null,
      }
    })
    .filter(Boolean)
}

export function lineTotal(item) {
  return item.unitPrice === null ? null : Math.round(item.unitPrice * item.quantity * 100) / 100
}

/** Total com IVA das linhas com preço (em cêntimos, para não acumular erros de arredondamento). */
export function quoteTotal(items) {
  const cents = items.reduce((sum, item) => sum + Math.round((lineTotal(item) ?? 0) * 100), 0)
  return cents / 100
}

export function hasMissingPrices(items) {
  return items.some(isMissingPrice)
}

/** Linhas que o backoffice completa com o preço do fornecedor (passo 4). */
export function supplierItems(items) {
  return items.filter((item) => item.kind === 'unpriced')
}

/** O orçamento está entre o diagnóstico e o fecho (reparação marcada ou recusa). */
export function isQuoteInProgress(ticket) {
  return ticket?.status !== 'responded' && IN_PROGRESS_STATUSES.includes(quoteStatusOf(ticket))
}

/** O diagnóstico já foi feito: o cartão do orçamento aparece e o prazo de 24 h deixa de se aplicar. */
export function hasDiagnosis(ticket) {
  const status = quoteStatusOf(ticket)
  return Boolean(ticket?.diagnosis) || (status !== null && status !== 'awaiting_diagnosis')
}

/**
 * Próxima ação do backoffice: `prices` (passo 4), `send` (5), `decide` (6), `pay` (7) ou `schedule` (8).
 * No estado `ready`, os preços do fornecedor ainda podem ser corrigidos antes do envio.
 */
export function nextQuoteAction(ticket) {
  if (!isQuoteInProgress(ticket)) return null
  switch (quoteStatusOf(ticket)) {
    case 'awaiting_supplier_prices':
      return 'prices'
    case 'ready':
      return 'send'
    case 'sent_to_client':
      return 'decide'
    case 'accepted':
      return 'pay'
    case 'paid':
      return 'schedule'
    default:
      return null
  }
}

/** Os preços do fornecedor e a previsão de entrega podem ser editados até o orçamento ser enviado. */
export function canEditSupplierPrices(ticket) {
  return isQuoteInProgress(ticket) && ['awaiting_supplier_prices', 'ready'].includes(quoteStatusOf(ticket))
}

/** Etapas do progresso do orçamento com o estado de cada uma (`done`, `current`, `rejected`, `todo`). */
export function quoteProgress(ticket) {
  const status = quoteStatusOf(ticket)
  const current = CURRENT_STEP[status] ?? 0
  return QUOTE_STEPS.map((step, index) => {
    if (status === 'rejected' && index === current) return { ...step, state: 'rejected' }
    if (status === 'rejected' && index > current) return { ...step, state: 'todo' }
    if (index < current) return { ...step, state: 'done' }
    return { ...step, state: index === current ? 'current' : 'todo' }
  })
}

/** Dia de hoje em Lisboa (`AAAA-MM-DD`). */
export function todayDateKey(now = new Date()) {
  return LISBON_DATE_KEY.format(now)
}

export function toDateKey(value) {
  const date = toDate(value)
  return date ? LISBON_DATE_KEY.format(date) : ''
}

function isValidDateKey(value) {
  if (!DATE_KEY_PATTERN.test(value)) return false
  const date = new Date(`${value}T12:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** Estado inicial do formulário do passo 4, a partir do ticket (o formulário é recriado com `key`). */
export function toSupplierPricesFormState(ticket) {
  const items = supplierItems(getQuoteItems(ticket))
  return {
    prices: Object.fromEntries(
      items.map((item) => [item.index, item.unitPrice === null ? '' : String(item.unitPrice).replace('.', ',')]),
    ),
    delivery_estimate: toDateKey(ticket?.delivery_estimate),
  }
}

/** Valida os preços do fornecedor (obrigatórios, > 0, até duas casas decimais) e a previsão de entrega. */
export function validateSupplierPrices(form) {
  const errors = { prices: {} }
  Object.entries(form.prices).forEach(([index, raw]) => {
    const value = String(raw ?? '').trim()
    if (!value) {
      errors.prices[index] = 'Indique o preço com IVA.'
      return
    }
    if (!PRICE_PATTERN.test(value)) {
      errors.prices[index] = 'Use um valor em euros, com até duas casas decimais (ex.: 125,50).'
      return
    }
    const price = Number(value.replace(',', '.'))
    if (price <= 0 || price > MAX_PRICE) errors.prices[index] = 'O preço tem de ser maior do que 0 €.'
  })
  if (form.delivery_estimate && !isValidDateKey(form.delivery_estimate)) {
    errors.delivery_estimate = 'Data inválida.'
  }
  const valid = Object.keys(errors.prices).length === 0 && !errors.delivery_estimate
  return { valid, errors }
}

export function toSupplierPricesPayload(form) {
  return {
    prices: Object.entries(form.prices).map(([index, raw]) => ({
      index: Number(index),
      unit_price: Number(String(raw).trim().replace(',', '.')),
    })),
    delivery_estimate: form.delivery_estimate || null,
  }
}

/** Data do pagamento: obrigatória e nunca no futuro (o pagamento já foi recebido, D-19). */
export function validatePaymentDate(value, todayKey = todayDateKey()) {
  if (!value) return 'Indique a data em que o pagamento foi recebido.'
  if (!isValidDateKey(value)) return 'Data inválida.'
  if (value > todayKey) return 'A data do pagamento não pode ser no futuro.'
  return ''
}
