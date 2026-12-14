import { useState } from 'react'
import ConfirmDialog from '../../../shared/components/ConfirmDialog'
import QuoteActionsPanel from '../components/QuoteActionsPanel'
import SupplierPricesForm from '../components/SupplierPricesForm'
import TicketQuoteCard from '../components/TicketQuoteCard'
import {
  canEditSupplierPrices,
  formatEuro,
  getQuoteItems,
  nextQuoteAction,
  quoteTotal,
  supplierItems,
  toSupplierPricesFormState,
  toSupplierPricesPayload,
  todayDateKey,
  validatePaymentDate,
  validateSupplierPrices,
} from '../utils/quote'
import { buildQuoteDocument } from '../utils/quotePrint'

const NO_ERRORS = { prices: {} }

/**
 * Orçamento técnico de uma avaria (D-20, passos 4 a 8): mostra o diagnóstico e as linhas e guarda o estado
 * dos formulários. A página monta-a com `key` pelo estado do orçamento, para os formulários recomeçarem a
 * partir do pedido gravado depois de cada passo (sem efeitos a copiar props).
 */
export default function TicketQuoteSection({
  ticket,
  cardRef,
  actionError,
  onClearError,
  onCompletePrices,
  onUpdateStage,
  onNotice,
}) {
  const [form, setForm] = useState(() => toSupplierPricesFormState(ticket))
  const [formErrors, setFormErrors] = useState(NO_ERRORS)
  const [rejectNote, setRejectNote] = useState('')
  const [paidDate, setPaidDate] = useState(() => todayDateKey())
  const [stageErrors, setStageErrors] = useState({})
  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)

  const items = getQuoteItems(ticket)
  const pricedBySupplier = supplierItems(items)
  const action = nextQuoteAction(ticket)
  const editingPrices = canEditSupplierPrices(ticket) && pricedBySupplier.length > 0
  const todayKey = todayDateKey()
  const total = formatEuro(quoteTotal(items))

  function handlePriceChange(event) {
    const { name, value } = event.target
    if (name === 'delivery_estimate') {
      setForm((previous) => ({ ...previous, delivery_estimate: value }))
      setFormErrors((previous) => ({ ...previous, delivery_estimate: undefined }))
      return
    }
    const index = name.replace('price-', '')
    setForm((previous) => ({ ...previous, prices: { ...previous.prices, [index]: value } }))
    setFormErrors((previous) => ({ ...previous, prices: { ...previous.prices, [index]: undefined } }))
  }

  async function handlePricesSubmit(event) {
    event.preventDefault()
    const { valid, errors } = validateSupplierPrices(form)
    setFormErrors(errors)
    if (!valid) return
    onClearError()
    setSaving(true)
    try {
      // Em caso de erro, os preços escritos ficam no formulário (RNF-GLB03).
      const saved = await onCompletePrices(toSupplierPricesPayload(form))
      if (saved) onNotice('Preços do fornecedor guardados. O orçamento está pronto a enviar ao cliente.')
    } finally {
      setSaving(false)
    }
  }

  function handleStageChange(event) {
    const { name, value } = event.target
    if (name === 'rejectNote') setRejectNote(value)
    if (name === 'paidDate') setPaidDate(value)
    setStageErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  function handlePrint() {
    const printWindow = window.open('', '_blank')
    if (!printWindow) {
      onNotice('O browser bloqueou a janela do orçamento. Permita janelas deste site e tente novamente.')
      return
    }
    printWindow.document.write(buildQuoteDocument(ticket))
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
  }

  function handleReject(event) {
    event.preventDefault()
    if (!rejectNote.trim()) {
      setStageErrors({ rejectNote: 'Indique o motivo da recusa antes de a registar.' })
      return
    }
    onClearError()
    setConfirm('rejected')
  }

  function handlePay(event) {
    event.preventDefault()
    const error = validatePaymentDate(paidDate, todayKey)
    if (error) {
      setStageErrors({ paidDate: error })
      return
    }
    onClearError()
    setConfirm('paid')
  }

  function openConfirm(stage) {
    onClearError()
    setConfirm(stage)
  }

  async function handleConfirm() {
    const saved = await onUpdateStage(confirm, { note: rejectNote, paidDate })
    if (saved) {
      onNotice(CONFIRMATIONS[confirm].notice)
      setConfirm(null)
    }
    return saved
  }

  const dialog = confirm ? CONFIRMATIONS[confirm] : null

  return (
    <>
      <TicketQuoteCard ticket={ticket} cardRef={cardRef} />

      {(editingPrices || action) && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5" aria-label="Ações do orçamento">
          {editingPrices && (
            <SupplierPricesForm
              items={pricedBySupplier}
              form={form}
              errors={formErrors}
              actionError={action === 'prices' ? actionError : ''}
              saving={saving}
              editing={action !== 'prices'}
              onChange={handlePriceChange}
              onSubmit={handlePricesSubmit}
              onDismissError={onClearError}
            />
          )}
          {action && action !== 'prices' && (
            <QuoteActionsPanel
              action={action}
              ticketId={ticket.id}
              client={ticket.client}
              rejectNote={rejectNote}
              paidDate={paidDate}
              todayKey={todayKey}
              errors={stageErrors}
              actionError={confirm ? '' : actionError}
              saving={saving}
              onChange={handleStageChange}
              onPrint={handlePrint}
              onSend={() => openConfirm('sent_to_client')}
              onAccept={() => openConfirm('accepted')}
              onReject={handleReject}
              onPay={handlePay}
              onDismissError={onClearError}
            />
          )}
        </section>
      )}

      {dialog && (
        <ConfirmDialog
          title={dialog.title}
          message={dialog.message(total)}
          confirmLabel={dialog.confirmLabel}
          danger={confirm === 'rejected'}
          error={actionError}
          onDismissError={onClearError}
          onConfirm={handleConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  )
}

const CONFIRMATIONS = {
  sent_to_client: {
    title: 'Registar envio do orçamento',
    message: (total) =>
      `Confirma que o orçamento (${total}, IVA incluído) e a previsão de entrega já foram enviados ao cliente?`,
    confirmLabel: 'Registar envio',
    notice: 'Envio registado. Aguarde a resposta do cliente.',
  },
  accepted: {
    title: 'Cliente aceitou o orçamento',
    message: (total) => `O orçamento de ${total} fica aceite. O passo seguinte é registar o pagamento antecipado.`,
    confirmLabel: 'Registar aceitação',
    notice: 'Aceitação registada. Registe o pagamento quando for recebido.',
  },
  rejected: {
    title: 'Cliente recusou o orçamento',
    message: () => 'O pedido fica respondido, com o motivo da recusa como resposta. Esta ação não se desfaz aqui.',
    confirmLabel: 'Registar recusa',
    notice: 'Recusa registada. O pedido ficou respondido.',
  },
  paid: {
    title: 'Registar pagamento antecipado',
    message: (total) => `Confirma que o pagamento de ${total} (IVA incluído) foi recebido?`,
    confirmLabel: 'Registar pagamento',
    notice: 'Pagamento registado. Já pode marcar a reparação.',
  },
}
