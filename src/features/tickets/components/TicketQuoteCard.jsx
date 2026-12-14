import { CARD_CLASS } from '../../../shared/components/uiClasses'
import { formatTicketDate, formatTicketDateTime } from '../utils/labels'
import {
  formatEuro,
  getQuoteItems,
  hasMissingPrices,
  isMissingPrice,
  lineTotal,
  quoteItemKindLabel,
  quoteProgress,
  quoteStatusLabel,
  quoteStatusOf,
  quoteTotal,
} from '../utils/quote'

const STEP_CLASSES = {
  done: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  current: 'border-primary bg-primary/5 text-primary',
  rejected: 'border-red-200 bg-red-50 text-red-700',
  todo: 'border-slate-200 bg-white text-slate-500',
}

const STEP_MARKS = { done: '✓', rejected: '✕' }

/**
 * Diagnóstico do técnico e orçamento técnico da avaria (D-20): etapas, linhas com preço (IVA incluído),
 * total e datas do envio, da decisão e do pagamento. Só apresenta dados.
 */
export default function TicketQuoteCard({ ticket, cardRef }) {
  const status = quoteStatusOf(ticket)
  const items = getQuoteItems(ticket)
  const diagnosis = ticket.diagnosis
  const confirmed = diagnosis?.confirmed !== false && status !== 'not_confirmed'
  const missing = hasMissingPrices(items)

  return (
    <section ref={cardRef} className={`${CARD_CLASS} space-y-5 p-5`} aria-labelledby="ticket-quote-title">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id="ticket-quote-title" className="font-semibold text-slate-800">
            Diagnóstico e orçamento
          </h2>
          <p className="mt-1 text-sm text-slate-500">Preços com IVA incluído.</p>
        </div>
        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
          {quoteStatusLabel(status)}
        </span>
      </div>

      {confirmed && (
        <ol className="grid gap-2 sm:grid-cols-3 xl:grid-cols-6" aria-label="Etapas do orçamento">
          {quoteProgress(ticket).map((step, index) => (
            <li
              key={step.key}
              aria-current={step.state === 'current' ? 'step' : undefined}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-medium ${STEP_CLASSES[step.state]}`}
            >
              <span aria-hidden="true">{STEP_MARKS[step.state] ?? index + 1}</span>
              <span>{step.label}</span>
              <span className="sr-only">
                {step.state === 'done'
                  ? '(concluída)'
                  : step.state === 'current'
                    ? '(etapa atual)'
                    : step.state === 'rejected'
                      ? '(recusado)'
                      : '(por fazer)'}
              </span>
            </li>
          ))}
        </ol>
      )}

      <div className="rounded-xl bg-slate-50 p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {confirmed ? 'Avaria confirmada' : 'Avaria não confirmada'}
          {ticket.diagnosedByName ? ` · ${ticket.diagnosedByName}` : ''}
          {diagnosis?.diagnosed_at ? ` · ${formatTicketDateTime(diagnosis.diagnosed_at)}` : ''}
        </p>
        <p className="mt-2 whitespace-pre-wrap text-sm text-slate-800">
          {diagnosis?.notes || 'O técnico não registou notas do diagnóstico.'}
        </p>
      </div>

      {items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <caption className="sr-only">Linhas do orçamento técnico</caption>
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">Tipo</th>
                <th scope="col" className="py-2 pr-3 font-medium">Descrição</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Qtd.</th>
                <th scope="col" className="py-2 pr-3 text-right font-medium">Preço unit.</th>
                <th scope="col" className="py-2 text-right font-medium">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.index}>
                  <td className="py-2 pr-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        isMissingPrice(item) ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {quoteItemKindLabel(item)}
                    </span>
                  </td>
                  <td className="whitespace-pre-wrap py-2 pr-3 text-slate-800">{item.description}</td>
                  <td className="py-2 pr-3 text-right text-slate-700">{item.quantity}</td>
                  <td className="py-2 pr-3 text-right text-slate-700">{formatEuro(item.unitPrice)}</td>
                  <td className="py-2 text-right font-medium text-slate-800">{formatEuro(lineTotal(item))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-primary">
                <th scope="row" colSpan={4} className="py-2 pr-3 font-semibold text-slate-800">
                  Total (IVA incluído){missing ? ' — falta o preço de alguns artigos' : ''}
                </th>
                <td className="py-2 text-right text-base font-bold text-primary">{formatEuro(quoteTotal(items))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <dl className="grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
        <QuoteDate label="Previsão de entrega" value={ticket.delivery_estimate} format={formatTicketDate} />
        <QuoteDate label="Enviado ao cliente" value={ticket.quote_sent_at} format={formatTicketDateTime} />
        <QuoteDate label="Decisão do cliente" value={ticket.quote_decided_at} format={formatTicketDateTime} />
        <QuoteDate label="Pagamento recebido" value={ticket.paid_at} format={formatTicketDate} />
      </dl>
    </section>
  )
}

function QuoteDate({ label, value, format }) {
  if (!value) return null
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{format(value)}</dd>
    </div>
  )
}
