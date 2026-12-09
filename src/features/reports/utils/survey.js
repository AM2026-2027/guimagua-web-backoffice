/**
 * Vistoria comercial feita na App Guimágua (D-21): map `appointments.survey` e fotografias em
 * `appointments/{id}/survey/` (foto do local e simulação por IA escolhida). Leitura tolerante:
 * valores em falta ou desconhecidos não partem o detalhe.
 */

const PROJECT_TYPE_LABELS = {
  new_build: 'Obra nova',
  renovation: 'Remodelação',
  new_client: 'Cliente angariado',
}

const POOL_SHAPE_LABELS = {
  rectangular: 'Retangular',
  freeform: 'Livre',
  roman_steps: 'Com escada romana',
}

const SITE_PHOTO_SUFFIX = '/survey/site.jpg'
const SIMULATION_SUFFIX = '/survey/simulation.jpg'

/** É uma vistoria: tem o map `survey` ou o serviço é do tipo `commercial_survey`. */
export function isSurvey(appointment) {
  return Boolean(appointment?.survey && typeof appointment.survey === 'object') || appointment?.serviceType === 'commercial_survey'
}

function finiteOrNull(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** Dados da vistoria já normalizados. */
export function getSurvey(appointment) {
  const raw = appointment?.survey && typeof appointment.survey === 'object' ? appointment.survey : {}
  return {
    projectType: typeof raw.project_type === 'string' ? raw.project_type : null,
    poolShape: typeof raw.pool_shape === 'string' ? raw.pool_shape : null,
    lengthM: finiteOrNull(raw.length_m),
    widthM: finiteOrNull(raw.width_m),
    clientWishes: typeof raw.client_wishes === 'string' ? raw.client_wishes.trim() : '',
    simulationsGenerated: finiteOrNull(raw.simulations_generated) ?? 0,
  }
}

export function projectTypeLabel(value) {
  return value ? PROJECT_TYPE_LABELS[value] ?? value : '—'
}

export function poolShapeLabel(value) {
  return value ? POOL_SHAPE_LABELS[value] ?? value : '—'
}

const metres = new Intl.NumberFormat('pt-PT', { maximumFractionDigits: 1 })

/** Medidas aproximadas, por exemplo "8,5 × 4 m"; só uma conhecida aparece com o nome. */
export function formatDimensions({ lengthM, widthM }) {
  if (lengthM !== null && widthM !== null) return `${metres.format(lengthM)} × ${metres.format(widthM)} m`
  if (lengthM !== null) return `Comprimento ${metres.format(lengthM)} m`
  if (widthM !== null) return `Largura ${metres.format(widthM)} m`
  return '—'
}

/** Caminhos da foto do local e da simulação em `photo_paths` (ou `null` se não existirem). */
export function getSurveyPhotoPaths(appointment) {
  const paths = Array.isArray(appointment?.photo_paths) ? appointment.photo_paths : []
  return {
    site: paths.find((path) => typeof path === 'string' && path.endsWith(SITE_PHOTO_SUFFIX)) ?? null,
    simulation: paths.find((path) => typeof path === 'string' && path.endsWith(SIMULATION_SUFFIX)) ?? null,
  }
}
