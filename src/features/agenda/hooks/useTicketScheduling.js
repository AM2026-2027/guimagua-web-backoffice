import { useEffect, useState } from 'react'
import { getTicketForScheduling } from '../../../services/agendaService'
import { getAgendaErrorMessage } from '../utils/errors'

const IDLE = { ticketId: null, ticket: null, loading: false, error: '' }

/**
 * Pedido de origem quando a agenda abre com `?ticket=<id>` (D-20, passo 2): o pedido, o cliente e a piscina,
 * para o formulário de novo agendamento os fixar.
 */
export function useTicketScheduling(ticketId) {
  const [state, setState] = useState(IDLE)

  useEffect(() => {
    if (!ticketId) return undefined
    let ignore = false
    getTicketForScheduling(ticketId)
      .then((ticket) => {
        if (ignore) return
        setState({
          ticketId,
          ticket: ticket?.client && ticket?.pool ? ticket : null,
          loading: false,
          error: !ticket
            ? 'O pedido indicado já não existe.'
            : !ticket.client || !ticket.pool
              ? 'O pedido não tem cliente ou piscina válidos. Corrija o pedido antes de agendar.'
              : '',
        })
      })
      .catch((error) => {
        console.error(error)
        if (!ignore) {
          setState({
            ticketId,
            ticket: null,
            loading: false,
            error: getAgendaErrorMessage(error, 'Não foi possível carregar o pedido de origem.'),
          })
        }
      })
    // Limpeza: ignora a resposta se o pedido mudar ou a página desmontar antes de carregar.
    return () => {
      ignore = true
    }
  }, [ticketId])

  if (!ticketId) return IDLE
  // Enquanto não chega a resposta do pedido atual, o estado é "a carregar" (sem copiar props em efeitos).
  if (state.ticketId !== ticketId) return { ticketId, ticket: null, loading: true, error: '' }
  return state
}
