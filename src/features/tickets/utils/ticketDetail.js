import { toDate } from './labels'

const READING_METRICS = [
  {
    key: 'ph_level',
    label: 'pH',
    unit: '',
    minimum: 'ph_min',
    maximum: 'ph_max',
  },
  {
    key: 'chlorine_ppm',
    label: 'Cloro',
    unit: 'ppm',
    minimum: 'chlorine_min_ppm',
    maximum: 'chlorine_max_ppm',
  },
  {
    key: 'temperature_c',
    label: 'Temperatura',
    unit: '°C',
    minimum: 'temperature_min_c',
    maximum: 'temperature_max_c',
  },
]

export function getPoolReadingMetrics(reading, thresholds) {
  return READING_METRICS.map((metric) => {
    const value = reading?.[metric.key]
    const minimum = thresholds?.[metric.minimum]
    const maximum = thresholds?.[metric.maximum]
    const hasRange = Number.isFinite(minimum) && Number.isFinite(maximum)

    return {
      ...metric,
      value: Number.isFinite(value) ? value : null,
      state:
        !Number.isFinite(value) || !hasRange
          ? 'unknown'
          : value >= minimum && value <= maximum
            ? 'normal'
            : 'alert',
    }
  })
}

const ACTIVE_VISIT_STATUSES = ['scheduled', 'in_progress']

const VISIT_STATUS_LABELS = {
  scheduled: 'Agendada',
  in_progress: 'Em curso',
  completed: 'Concluída',
  cancelled: 'Cancelada',
}

const LISBON_DATE_KEY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Lisbon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export function visitStatusLabel(value) {
  return VISIT_STATUS_LABELS[value] ?? 'Estado desconhecido'
}

/** A visita marcada a partir do pedido ainda está por fazer (agendada ou em curso). */
export function hasActiveVisit(ticket) {
  return ACTIVE_VISIT_STATUSES.includes(ticket?.visit?.status)
}

/** Avaria à espera de diagnóstico (D-20); os tickets antigos sem `quote_status` contam como tal. */
export function isAwaitingDiagnosis(ticket) {
  return (
    ticket?.category === 'breakdown' &&
    ticket.status !== 'responded' &&
    !ticket.diagnosis &&
    (ticket.quote_status ?? 'awaiting_diagnosis') === 'awaiting_diagnosis'
  )
}

/** Texto do botão que abre a agenda ligada ao pedido (D-20, passo 2). */
export function scheduleVisitLabel(ticket) {
  return isAwaitingDiagnosis(ticket) ? 'Marcar visita de diagnóstico' : 'Agendar visita'
}

/** A agenda abre o novo agendamento já ligado ao pedido. */
export function scheduleVisitPath(ticketId) {
  return `/agenda?view=day&ticket=${encodeURIComponent(ticketId)}`
}

/** Dia da visita na agenda (data em Lisboa). */
export function visitAgendaPath(visit) {
  const date = toDate(visit?.date)
  return date ? `/agenda?view=day&date=${LISBON_DATE_KEY.format(date)}` : '/agenda'
}
