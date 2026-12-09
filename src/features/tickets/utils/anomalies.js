// Avarias agrupadas num ticket `breakdown` (D-20): `tickets.anomalies` e as fotografias em `photo_paths`.

export const EQUIPMENT_LABELS = {
  filtration_pump: 'Bomba de filtração',
  filter: 'Filtro',
  salt_chlorinator: 'Eletrólise de sal',
  heating: 'Aquecimento',
  lighting: 'Iluminação',
  electrical_panel: 'Quadro elétrico',
  cleaning_robot: 'Robot de limpeza',
  structure: 'Estrutura/revestimento',
  other: 'Outro',
}

export const REPORTER_LABELS = {
  technician: 'Técnico',
  client: 'Cliente',
}

export function equipmentLabel(value) {
  return EQUIPMENT_LABELS[value] ?? value ?? 'Sem equipamento indicado'
}

export function reporterLabel(value) {
  return REPORTER_LABELS[value] ?? 'Origem desconhecida'
}

function stringList(value) {
  return Array.isArray(value) ? value.filter((item) => typeof item === 'string' && item) : []
}

/**
 * Avarias do ticket, prontas a mostrar. Valores desconhecidos não rebentam o ecrã:
 * itens sem descrição são ignorados e as listas em falta passam a vazias.
 */
export function getTicketAnomalies(ticket) {
  const items = Array.isArray(ticket?.anomalies) ? ticket.anomalies : []
  return items
    .filter((item) => item && typeof item.description === 'string' && item.description.trim())
    .map((item, index) => ({
      key: `${index}-${item.reported_at?.seconds ?? ''}`,
      equipment: item.equipment ?? null,
      description: item.description.trim(),
      priority: item.priority ?? 'normal',
      reporterRole: item.reported_by_role ?? null,
      appointmentId: item.appointment_id ?? null,
      reportedAt: item.reported_at ?? null,
      photoPaths: stringList(item.photo_paths),
    }))
}

/** Fotografias do ticket que não pertencem a nenhuma avaria (ex.: pedidos da App Cliente sem `anomalies`). */
export function getLoosePhotoPaths(ticket, anomalies) {
  const used = new Set(anomalies.flatMap((anomaly) => anomaly.photoPaths))
  return stringList(ticket?.photo_paths).filter((path) => !used.has(path))
}
