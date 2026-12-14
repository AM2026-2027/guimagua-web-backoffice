import ErrorAlert from '../../../shared/components/ErrorAlert'
import FormField from '../../../shared/components/FormField'
import { INPUT_CLASS, INPUT_ERROR_CLASS, PRIMARY_BUTTON } from '../../../shared/components/uiClasses'

/**
 * D-20, passo 4: preço do fornecedor (com IVA) de cada artigo sem preço tabelado e previsão de entrega.
 * Formulário controlado; o estado vive na secção do orçamento.
 */
export default function SupplierPricesForm({ items, form, errors, actionError, saving, editing, onChange, onSubmit, onDismissError }) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4" aria-labelledby="supplier-prices-title">
      <div>
        <h3 id="supplier-prices-title" className="font-semibold text-slate-800">
          {editing ? 'Corrigir preços do fornecedor' : 'Preços do fornecedor'}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Preencha o preço unitário de cada artigo, com IVA incluído, depois de falar com o fornecedor.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <FormField
            key={item.index}
            id={`supplier-price-${item.index}`}
            label={`${item.description} (× ${item.quantity})`}
            required
            error={errors.prices?.[item.index]}
            hint="Preço unitário em euros, com IVA."
          >
            {(fieldProps) => (
              <input
                {...fieldProps}
                name={`price-${item.index}`}
                inputMode="decimal"
                autoComplete="off"
                value={form.prices[item.index] ?? ''}
                onChange={onChange}
                disabled={saving}
                className={`${INPUT_CLASS} ${errors.prices?.[item.index] ? INPUT_ERROR_CLASS : ''}`}
              />
            )}
          </FormField>
        ))}

        <FormField
          id="supplier-delivery-estimate"
          label="Previsão de entrega das peças"
          optional
          error={errors.delivery_estimate}
        >
          {(fieldProps) => (
            <input
              {...fieldProps}
              type="date"
              name="delivery_estimate"
              value={form.delivery_estimate}
              onChange={onChange}
              disabled={saving}
              className={`${INPUT_CLASS} ${errors.delivery_estimate ? INPUT_ERROR_CLASS : ''}`}
            />
          )}
        </FormField>
      </div>

      <ErrorAlert message={actionError} onClose={onDismissError} />
      <button type="submit" disabled={saving} className={PRIMARY_BUTTON}>
        {saving ? 'A guardar...' : editing ? 'Guardar correção' : 'Guardar preços'}
      </button>
    </form>
  )
}
