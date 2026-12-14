import { Link } from 'react-router'
import ErrorAlert from '../../../shared/components/ErrorAlert'
import FormField from '../../../shared/components/FormField'
import {
  DANGER_BUTTON,
  INPUT_CLASS,
  INPUT_ERROR_CLASS,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
} from '../../../shared/components/uiClasses'
import { scheduleVisitPath } from '../utils/ticketDetail'

/**
 * Próxima ação do orçamento (D-20, passos 5 a 8). Só apresenta: os dados e as ações vêm por props.
 * O envio do orçamento ao cliente é manual (email ou telefone), como as respostas aos pedidos.
 */
export default function QuoteActionsPanel({
  action,
  ticketId,
  client,
  rejectNote,
  paidDate,
  todayKey,
  errors,
  actionError,
  saving,
  onChange,
  onPrint,
  onSend,
  onAccept,
  onReject,
  onPay,
  onDismissError,
}) {
  return (
    <div className="space-y-4 border-t border-slate-200 pt-4">
      {(action === 'send' || action === 'decide') && (
        <div className="flex flex-wrap gap-3 text-sm">
          <button type="button" onClick={onPrint} className={SECONDARY_BUTTON}>
            Imprimir ou guardar PDF
          </button>
          {client?.email && (
            <a href={`mailto:${client.email}`} className="self-center text-primary hover:underline">
              Abrir email do cliente
            </a>
          )}
        </div>
      )}

      {action === 'send' && (
        <div className="space-y-2">
          <p className="text-sm text-slate-600">
            Envie o orçamento e a previsão de entrega ao cliente e registe o envio. O envio é manual.
          </p>
          <button type="button" onClick={onSend} disabled={saving} className={PRIMARY_BUTTON}>
            Registar envio ao cliente
          </button>
        </div>
      )}

      {action === 'decide' && (
        <form onSubmit={onReject} noValidate className="space-y-3">
          <p className="text-sm text-slate-600">Registe a resposta do cliente ao orçamento.</p>
          <FormField
            id="quote-reject-note"
            label="Motivo da recusa"
            hint="Só é preciso se o cliente recusar. Fica como resposta do pedido."
            error={errors.rejectNote}
          >
            {(fieldProps) => (
              <textarea
                {...fieldProps}
                name="rejectNote"
                rows={3}
                value={rejectNote}
                onChange={onChange}
                disabled={saving}
                className={`${INPUT_CLASS} ${errors.rejectNote ? INPUT_ERROR_CLASS : ''}`}
              />
            )}
          </FormField>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onAccept} disabled={saving} className={PRIMARY_BUTTON}>
              Cliente aceitou
            </button>
            <button type="submit" disabled={saving} className={DANGER_BUTTON}>
              Cliente recusou
            </button>
          </div>
        </form>
      )}

      {action === 'pay' && (
        <form onSubmit={onPay} noValidate className="space-y-3">
          <p className="text-sm text-slate-600">
            Registe o pagamento antecipado, recebido fora das apps. Depois, a reparação pode ser marcada.
          </p>
          <div className="max-w-xs">
            <FormField id="quote-paid-date" label="Data do pagamento" required error={errors.paidDate}>
              {(fieldProps) => (
                <input
                  {...fieldProps}
                  type="date"
                  name="paidDate"
                  max={todayKey}
                  value={paidDate}
                  onChange={onChange}
                  disabled={saving}
                  className={`${INPUT_CLASS} ${errors.paidDate ? INPUT_ERROR_CLASS : ''}`}
                />
              )}
            </FormField>
          </div>
          <button type="submit" disabled={saving} className={PRIMARY_BUTTON}>
            Registar pagamento
          </button>
        </form>
      )}

      {action === 'schedule' && (
        <div className="space-y-2">
          <p className="text-sm text-slate-600">
            Pagamento registado. Marque a visita de reparação: o pedido fica respondido com a data da visita.
          </p>
          <Link to={scheduleVisitPath(ticketId)} className={PRIMARY_BUTTON}>
            Marcar reparação
          </Link>
        </div>
      )}

      <ErrorAlert message={actionError} onClose={onDismissError} />
    </div>
  )
}
