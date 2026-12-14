import { toDate } from './labels'
import { evaluateReadingAlerts } from './thresholds'

/**
 * Telemetria em tempo real no dashboard (RF-WEB05, D-22). Funções puras: recebem os documentos de
 * `pool_telemetry`, os limiares e o "agora", e devolvem o estado de cada piscina.
 */

/** A telemetria só conta com 30 minutos ou menos (a mesma regra da App Guimágua). */
export const TELEMETRY_MAX_AGE_MINUTES = 30

export const TELEMETRY_FILTERS = [
  { value: 'alerts', label: 'Em alerta' },
  { value: 'stale', label: 'Sem dados' },
  { value: 'all', label: 'Todas' },
]

// Diferença mínima entre o envio atual e o mais antigo das últimas 10 leituras para contar como subida ou descida.
const TREND_STEP = { ph_level: 0.05, chlorine_ppm: 0.05, temperature_c: 0.3, salinity_gl: 0.1 }

/** Minutos desde o último envio, ou `null` se não houver data. */
export function telemetryAgeMinutes(telemetry, nowMs) {
  const date = toDate(telemetry?.updated_at)
  if (!date) return null
  return Math.max(0, Math.floor((nowMs - date.getTime()) / 60000))
}

/** Sem envios há mais de 30 minutos (simulador ou sensor parado), ou sem data. */
export function isTelemetryStale(telemetry, nowMs) {
  const age = telemetryAgeMinutes(telemetry, nowMs)
  return age === null || age > TELEMETRY_MAX_AGE_MINUTES
}

/** Tendência de um valor: o envio atual comparado com o mais antigo de `recent`. */
export function metricTrend(telemetry, field) {
  const recent = Array.isArray(telemetry?.recent) ? telemetry.recent : []
  const current = Number(telemetry?.[field])
  const oldest = Number(recent.at(-1)?.[field])
  if (recent.length < 2 || !Number.isFinite(current) || !Number.isFinite(oldest)) return null
  const step = TREND_STEP[field] ?? 0
  if (current - oldest > step) return 'up'
  if (oldest - current > step) return 'down'
  return 'flat'
}

function severityRank(status) {
  if (status.stale) return 1
  if (status.deviations.some((item) => item.severity === 'critical')) return 3
  return status.deviations.length > 0 ? 2 : 0
}

/**
 * Estado de cada piscina: desvios aos limiares (só com dados recentes: valores antigos não dão alerta),
 * se está sem dados, e os nomes da piscina e do cliente. Ordem: crítico, atenção, sem dados, conformes.
 */
export function buildTelemetryStatuses(items, thresholds, poolsById, clientsById, nowMs) {
  return items
    .map((telemetry) => {
      const pool = poolsById[telemetry.pool_id ?? telemetry.id] ?? null
      const client = pool?.client_id ? (clientsById[pool.client_id] ?? null) : null
      const stale = isTelemetryStale(telemetry, nowMs)
      return {
        telemetry,
        pool,
        client,
        stale,
        ageMinutes: telemetryAgeMinutes(telemetry, nowMs),
        deviations: stale ? [] : evaluateReadingAlerts(telemetry, thresholds),
      }
    })
    .sort((first, second) => {
      const rank = severityRank(second) - severityRank(first)
      if (rank !== 0) return rank
      const firstName = first.pool?.name ?? first.telemetry.id
      const secondName = second.pool?.name ?? second.telemetry.id
      return String(firstName).localeCompare(String(secondName), 'pt')
    })
}

export function filterTelemetryStatuses(statuses, filter) {
  if (filter === 'alerts') return statuses.filter((status) => status.deviations.length > 0)
  if (filter === 'stale') return statuses.filter((status) => status.stale)
  return statuses
}

/** Piscinas com valores do sensor fora dos limiares (para o KPI). */
export function countSensorAlerts(statuses) {
  return statuses.filter((status) => status.deviations.length > 0).length
}

/** Texto da idade do último envio. */
export function telemetryAgeLabel(ageMinutes) {
  if (ageMinutes === null) return 'sem data de envio'
  if (ageMinutes < 1) return 'agora mesmo'
  if (ageMinutes < 60) return `há ${ageMinutes} min`
  const hours = Math.floor(ageMinutes / 60)
  if (hours < 24) return `há ${hours} h`
  const days = Math.floor(hours / 24)
  return `há ${days} ${days === 1 ? 'dia' : 'dias'}`
}
