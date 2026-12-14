import { Link } from 'react-router'
import { CARD_CLASS, SECONDARY_BUTTON } from '../../../shared/components/uiClasses'
import { formatTicketDateTime } from '../utils/labels'
import { hasActiveVisit, visitAgendaPath, visitStatusLabel } from '../utils/ticketDetail'

/**
 * Visita mais recente marcada a partir do pedido (`tickets.appointment_id`, D-20 passo 2).
 * Só aparece enquanto está agendada ou em curso: depois disso, o botão do cabeçalho volta a permitir marcar outra.
 */
export default function TicketVisitCard({ ticket }) {
  if (!hasActiveVisit(ticket)) return null
  const visit = ticket.visit
  return (
    <section className={`${CARD_CLASS} p-5`} aria-labelledby="ticket-visit-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="ticket-visit-title" className="font-semibold text-slate-800">
            Visita marcada
          </h2>
          <p className="mt-1 text-sm text-slate-700">
            {formatTicketDateTime(visit.date)} · {visit.techName ?? 'Colaborador não identificado'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Estado: {visitStatusLabel(visit.status)}</p>
        </div>
        <Link to={visitAgendaPath(visit)} className={SECONDARY_BUTTON}>
          Ver na agenda
        </Link>
      </div>
    </section>
  )
}
