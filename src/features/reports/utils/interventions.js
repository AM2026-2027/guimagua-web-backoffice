/**
 * Junta a cada agendamento os nomes já carregados (cliente, piscina, técnico, serviço), para a tabela,
 * a pesquisa local e a exportação. `lookups`: { clients, pools, staff, services } (Maps por id).
 */
export function decorateAppointment(appointment, lookups) {
  const pool = lookups.pools.get(appointment.pool_id)
  const clientId = appointment.client_id ?? pool?.client_id
  const client = lookups.clients.get(clientId)
  const tech = lookups.staff.get(appointment.tech_id)
  const service = lookups.services.get(appointment.service_id)
  return {
    ...appointment,
    clientName: client?.name ?? appointment.client_name ?? '—',
    poolName: pool?.name || pool?.local_address || '—',
    techName: tech?.name ?? appointment.tech_name ?? '—',
    serviceName: service?.name ?? '—',
    // Tipo do serviço, para o detalhe distinguir as vistorias comerciais (D-21).
    serviceType: service?.type ?? null,
  }
}

/**
 * Converte uma linha da lista de Relatórios (`listReportsPage` + nomes do `useReports`) no formato do detalhe
 * da intervenção e da impressão: os mesmos nomes que `decorateAppointment` dá à rota do dia.
 */
export function toInterventionDetail(report) {
  return {
    ...report,
    clientName: report.client?.name ?? report.client_name ?? '—',
    poolName: report.pool?.name || report.pool?.local_address || '—',
    techName: report.technician?.name ?? report.tech_name ?? '—',
    serviceName: report.service?.name ?? '—',
    // Tipo do serviço, para o detalhe distinguir as vistorias comerciais (D-21).
    serviceType: report.service?.type ?? null,
  }
}

/**
 * Texto de uma nota (`tech_notes` ou `notes`) sem espaços nas pontas, ou `null` se estiver vazia ou não for texto.
 * P-08: `tech_notes` são as notas que o técnico escreve na App Guimágua; `notes` são as do agendamento (backoffice).
 */
export function noteText(value) {
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text.length > 0 ? text : null
}

/** Checklist `map<string, boolean>` → lista ordenada pela ordem de inserção. */
export function checklistEntries(checklistResults) {
  if (!checklistResults || typeof checklistResults !== 'object') return []
  return Object.entries(checklistResults).map(([task, done]) => ({ task, done: Boolean(done) }))
}
