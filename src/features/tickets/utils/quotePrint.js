import { formatTicketDate } from './labels'
import { formatEuro, getQuoteItems, lineTotal, quoteItemKindLabel, quoteTotal } from './quote'

/**
 * Orçamento formal para imprimir ou guardar em PDF pelo browser (D-20, passo 5). Devolve um documento HTML
 * completo; todos os textos vindos do Firestore são escapados.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ESCAPES[character])
}

export function buildQuoteDocument(ticket, issuedAt = new Date()) {
  const items = getQuoteItems(ticket)
  const client = ticket.client ?? {}
  const pool = ticket.pool ?? {}
  const rows = items
    .map(
      (item) => `<tr>
        <td>${escapeHtml(quoteItemKindLabel(item))}</td>
        <td>${escapeHtml(item.description)}</td>
        <td class="num">${escapeHtml(item.quantity)}</td>
        <td class="num">${escapeHtml(formatEuro(item.unitPrice))}</td>
        <td class="num">${escapeHtml(formatEuro(lineTotal(item)))}</td>
      </tr>`,
    )
    .join('')
  const delivery = ticket.delivery_estimate
    ? `<p><strong>Previsão de entrega das peças:</strong> ${escapeHtml(formatTicketDate(ticket.delivery_estimate))}</p>`
    : ''
  const notes = ticket.diagnosis?.notes
    ? `<h2>Diagnóstico</h2><p class="pre">${escapeHtml(ticket.diagnosis.notes)}</p>`
    : ''

  return `<!DOCTYPE html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<title>Orçamento ${escapeHtml(ticket.id)} · Guimágua</title>
<style>
  body { font-family: system-ui, sans-serif; color: #1e293b; margin: 32px; font-size: 14px; }
  header { display: flex; justify-content: space-between; border-bottom: 3px solid #0B4F6C; padding-bottom: 12px; }
  h1 { color: #0B4F6C; margin: 0; font-size: 22px; }
  h2 { color: #0B4F6C; font-size: 15px; margin-top: 24px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border-bottom: 1px solid #e2e8f0; padding: 8px 6px; text-align: left; vertical-align: top; }
  th { background: #F4F7F9; font-size: 12px; text-transform: uppercase; }
  .num { text-align: right; white-space: nowrap; }
  .total td { font-weight: 700; border-top: 2px solid #0B4F6C; }
  .pre { white-space: pre-wrap; }
  .muted { color: #64748b; font-size: 12px; }
  @media print { body { margin: 12mm; } }
</style>
</head>
<body>
<header>
  <div><h1>Guimágua</h1><p class="muted">Construção, remodelação e manutenção de piscinas</p></div>
  <div style="text-align:right"><strong>Orçamento de reparação</strong><br>
    <span class="muted">Pedido ${escapeHtml(ticket.id)}<br>Emitido em ${escapeHtml(formatTicketDate(issuedAt))}</span></div>
</header>
<h2>Cliente</h2>
<p>${escapeHtml(client.name ?? 'Cliente')}${client.nif ? ` · NIF ${escapeHtml(client.nif)}` : ''}<br>
${escapeHtml([pool.name, pool.local_address].filter(Boolean).join(' — '))}</p>
${notes}
<h2>Artigos e serviços</h2>
<table>
  <thead><tr><th>Tipo</th><th>Descrição</th><th class="num">Qtd.</th><th class="num">Preço unit.</th><th class="num">Subtotal</th></tr></thead>
  <tbody>${rows}</tbody>
  <tfoot><tr class="total"><td colspan="4">Total (IVA incluído)</td><td class="num">${escapeHtml(formatEuro(quoteTotal(items)))}</td></tr></tfoot>
</table>
${delivery}
<p class="muted">Todos os valores incluem IVA à taxa legal em vigor. A reparação é marcada depois da aceitação do orçamento e do pagamento antecipado.</p>
</body>
</html>`
}
