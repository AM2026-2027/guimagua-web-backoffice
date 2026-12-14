export const REPORT_TYPE_OPTIONS = [
  { value: 'maintenance', label: 'Manutenção' },
  { value: 'repair', label: 'Reparação' },
  { value: 'commercial_survey', label: 'Vistoria comercial' },
]

// Separadores do módulo (o ativo vive em `?tab=` no endereço).
export const REPORT_TABS = [
  { value: 'interventions', label: 'Intervenções' },
  { value: 'routes', label: 'Rotas da equipa' },
  { value: 'stock', label: 'Movimentos de stock' },
]

// Rótulos PT-PT e cores dos estados guardados em minúsculas snake_case (D-07).
export const APPOINTMENT_STATUS = {
  scheduled: { label: 'Agendado', className: 'bg-sky-50 text-primary ring-sky-200' },
  in_progress: { label: 'Em curso', className: 'bg-amber-50 text-amber-800 ring-amber-200' },
  completed: { label: 'Concluído', className: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  cancelled: { label: 'Cancelado', className: 'bg-slate-100 text-slate-600 ring-slate-200' },
}

export const MOVEMENT_TYPES = [
  { value: '', label: 'Entradas e saídas' },
  { value: 'in', label: 'Só entradas' },
  { value: 'out', label: 'Só saídas' },
]

const MOVEMENT_SOURCES = {
  initial_stock: 'Stock inicial',
  manual_adjustment: 'Ajuste no backoffice',
  appointment: 'Intervenção',
}

const TYPE_LABELS = Object.fromEntries(REPORT_TYPE_OPTIONS.map((option) => [option.value, option.label]))
const POOL_TREATMENT_LABELS = { chlorine: 'Cloro', salt: 'Sal', other: 'Outro' }

export function reportTypeLabel(value) {
  return value ? TYPE_LABELS[value] ?? value : '—'
}

export function poolTreatmentLabel(value) {
  return value ? POOL_TREATMENT_LABELS[value] ?? value : ''
}

export function appointmentStatusLabel(value) {
  return value ? APPOINTMENT_STATUS[value]?.label ?? value : '—'
}

export function movementTypeLabel(type) {
  if (type === 'in') return 'Entrada'
  if (type === 'out') return 'Saída'
  return type ?? '—'
}

export function movementSourceLabel(source) {
  return MOVEMENT_SOURCES[source] ?? source ?? '—'
}

const DECIMAL = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 2 })

/** Número em PT-PT com unidade opcional; valores em falta ou não numéricos mostram "—". */
export function formatNumber(value, unit) {
  const number = Number(value)
  if (value === null || value === undefined || value === '' || !Number.isFinite(number)) return '—'
  return `${DECIMAL.format(number)}${unit ? ` ${unit}` : ''}`
}

/** Minúsculas e sem acentos, para a pesquisa local nas páginas carregadas. */
export function normalizeText(value = '') {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

export function technicianInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return `${parts[0][0]}${parts.length > 1 ? parts[parts.length - 1][0] : ''}`.toUpperCase()
}

export function formatReading(value, maximumFractionDigits = 1) {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('pt-PT', { maximumFractionDigits }).format(value)
}

/**
 * Origem de uma leitura (decisão do product owner, D-22): "Manual · técnico" para as `pool_readings`
 * (as antigas, sem `source`, também são manuais) e "Sensor" para a telemetria.
 */
export function readingSourceLabel(reading, techName) {
  if (reading?.source && reading.source !== 'manual') return 'Sensor'
  return techName ? `Manual · ${techName}` : 'Manual'
}

const SENSOR_METRIC_LABELS = { ph: 'pH', chlorine: 'cloro', temperature: 'temperatura', salinity: 'salinidade' }

/** Resultado da comparação com o sensor no fecho (`telemetry_check`, D-22), em texto. */
export function sensorCheckLabel(check) {
  if (!check?.status) return '—'
  if (check.status === 'ok') return 'Bate certo com o sensor'
  if (check.status === 'unavailable') return 'Sensor sem dados recentes'
  const metrics = (check.metrics ?? []).map((metric) => SENSOR_METRIC_LABELS[metric] ?? metric).join(', ')
  return `Diferente do sensor${metrics ? ` (${metrics})` : ''}: possível avaria`
}
