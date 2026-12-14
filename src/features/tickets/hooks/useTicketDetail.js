import { useCallback, useEffect, useState } from 'react'
import {
  completeSupplierPrices as completeSupplierPricesDocument,
  getTicketDetail,
  listTicketAppointmentsPage,
  updateQuoteStage as updateQuoteStageDocument,
  updateTicketStatus as updateTicketStatusDocument,
} from '../../../services/ticketsService'
import { getTicketsErrorMessage } from '../utils/errors'

const EMPTY_DETAIL = { key: null, ticket: null, error: '' }

export function useTicketDetail(ticketId) {
  const [reloadToken, setReloadToken] = useState(0)
  const [detail, setDetail] = useState(EMPTY_DETAIL)
  const [actionError, setActionError] = useState('')
  const [appointmentsError, setAppointmentsError] = useState('')
  const [loadingMoreAppointments, setLoadingMoreAppointments] = useState(false)
  const key = `${ticketId ?? ''}:${reloadToken}`

  useEffect(() => {
    if (!ticketId) return undefined

    let ignore = false
    async function load() {
      try {
        const ticket = await getTicketDetail(ticketId)
        if (!ignore) {
          setDetail({
            key,
            ticket,
            error: ticket ? '' : 'Pedido não encontrado.',
          })
        }
      } catch (error) {
        console.error(error)
        if (!ignore) {
          setDetail({
            ...EMPTY_DETAIL,
            key,
            error: getTicketsErrorMessage(error, 'Não foi possível carregar o pedido.'),
          })
        }
      }
    }

    load()
    return () => {
      ignore = true
    }
  }, [ticketId, key])

  const reload = useCallback(() => {
    setActionError('')
    setAppointmentsError('')
    setReloadToken((token) => token + 1)
  }, [])

  async function loadMoreAppointments() {
    const ticket = detail.ticket
    if (!ticket?.pool_id || !ticket.appointmentsHasMore || loadingMoreAppointments) return false

    setLoadingMoreAppointments(true)
    setAppointmentsError('')
    try {
      const page = await listTicketAppointmentsPage(ticket.pool_id, ticket.appointmentsCursor)
      setDetail((previous) => ({
        ...previous,
        ticket: {
          ...previous.ticket,
          appointments: [...previous.ticket.appointments, ...page.items],
          appointmentsCursor: page.cursor,
          appointmentsHasMore: page.hasMore,
        },
      }))
      return true
    } catch (error) {
      console.error(error)
      setAppointmentsError(
        getTicketsErrorMessage(error, 'Não foi possível carregar mais intervenções.'),
      )
      return false
    } finally {
      setLoadingMoreAppointments(false)
    }
  }

  // Grava uma alteração e junta o pedido atualizado ao detalhe já carregado (sem voltar a ler o resto).
  async function applyUpdate(save, fallbackMessage) {
    setActionError('')
    try {
      const updated = await save()
      if (!updated) throw new Error('Pedido não encontrado.')
      setDetail((previous) => ({
        ...previous,
        ticket: { ...previous.ticket, ...updated },
        error: '',
      }))
      return true
    } catch (error) {
      console.error(error)
      setActionError(getTicketsErrorMessage(error, fallbackMessage))
      return false
    }
  }

  function updateStatus(status, responseMessage = '') {
    return applyUpdate(
      () => updateTicketStatusDocument(ticketId, status, responseMessage),
      'Não foi possível atualizar o pedido.',
    )
  }

  /** D-20, passo 4: preços do fornecedor e previsão de entrega. */
  function completeSupplierPrices(payload) {
    return applyUpdate(
      () => completeSupplierPricesDocument(ticketId, payload),
      'Não foi possível guardar os preços do fornecedor.',
    )
  }

  /** D-20, passos 5 a 7: enviado, aceite ou recusado, e pago. */
  function updateQuoteStage(stage, options) {
    return applyUpdate(
      () => updateQuoteStageDocument(ticketId, stage, options),
      'Não foi possível atualizar o orçamento.',
    )
  }

  const loading = Boolean(ticketId) && detail.key !== key

  return {
    ticket: !ticketId || loading ? null : detail.ticket,
    loading,
    error: !ticketId || loading ? '' : detail.error,
    reload,
    actionError,
    clearActionError: () => setActionError(''),
    appointmentsError,
    loadingMoreAppointments,
    loadMoreAppointments,
    updateStatus,
    completeSupplierPrices,
    updateQuoteStage,
  }
}
