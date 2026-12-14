// Texto que começa por =, +, -, @ ou tabulação seria lido como fórmula pelo Excel: prefixa-se com apóstrofo.
// Os números (ex.: um atraso de -5 minutos) ficam como estão.
function safeText(value) {
  if (typeof value === 'number') return String(value)
  const text = String(value ?? '')
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text
}

function csvCell(value) {
  return `"${safeText(value).replace(/"/g, '""')}"`
}

export function reportsToCsv(reports, formatDateTime) {
  const rows = [
    ['ID da intervenção', 'Data agendada', 'Cliente', 'Piscina', 'Técnico', 'Tipo de serviço', 'Estado', 'PDF disponível'],
    ...reports.map((report) => [
      report.id,
      formatDateTime(report.date),
      report.client?.name ?? report.client_name ?? '',
      report.pool?.name ?? report.pool?.local_address ?? '',
      report.technician?.name ?? report.tech_name ?? '',
      report.service?.name ?? '',
      report.status,
      report.report_pdf_path ? 'Sim' : 'Não',
    ]),
  ]
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`
}

/**
 * CSV compatível com o Excel em PT-PT: separador ";", BOM UTF-8 para os acentos e aspas escapadas.
 * `columns`: [{ header, value: (row) => texto }].
 */
export function buildCsv(rows, columns) {
  const escape = (value) => {
    const text = safeText(value)
    return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  const lines = [
    columns.map((column) => escape(column.header)).join(';'),
    ...rows.map((row) => columns.map((column) => escape(column.value(row))).join(';')),
  ]
  return `\uFEFF${lines.join('\r\n')}`
}

/** Nome do ficheiro, ex.: "movimentos-stock-2026-12-14.csv". */
export function csvFileName(prefix, dateInput) {
  return `${prefix}${dateInput ? `-${dateInput}` : ''}.csv`
}
