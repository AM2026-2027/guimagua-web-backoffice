import { originCategoryLabel } from '../utils/labels'
import { getRepairParts } from '../utils/repairParts'

/**
 * Cliente e piscina de um agendamento marcado a partir de um pedido (D-20, passo 2): vêm do pedido e não se
 * alteram aqui. O agendamento fica ligado ao pedido (`ticket_id`).
 */
export default function OriginSummary({ origin }) {
  const pool = origin.pool
  const repairParts = getRepairParts(origin)
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-primary">
        A marcar a partir do pedido <strong>#{origin.id}</strong> ({originCategoryLabel(origin.category)}). O
        agendamento fica ligado a este pedido.
      </p>
      <dl className="grid gap-4 text-sm md:grid-cols-2">
        <div>
          <dt className="text-xs text-slate-500">Cliente</dt>
          <dd className="font-medium text-slate-800">{origin.client.name ?? 'Cliente sem nome'}</dd>
          {origin.client.email && <dd className="text-xs text-slate-500">{origin.client.email}</dd>}
        </div>
        <div>
          <dt className="text-xs text-slate-500">Piscina</dt>
          <dd className="font-medium text-slate-800">
            {[pool.name, pool.local_address].filter(Boolean).join(' — ') || `Piscina ${pool.id}`}
          </dd>
        </div>
      </dl>
      {repairParts.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm">
          <p className="font-medium text-amber-900">Peças do orçamento aceite (confirme que estão em armazém)</p>
          <ul className="mt-1 list-inside list-disc text-amber-900">
            {repairParts.map((part) => (
              <li key={part.key}>
                {part.description} × {part.quantity}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
