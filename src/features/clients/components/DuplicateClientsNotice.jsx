import { LINK_BUTTON, SECONDARY_BUTTON } from '../../../shared/components/uiClasses'
import { canMoveAppAccount, duplicateReasons, formatReasons } from '../utils/duplicates'
import { formatClientNumber } from '../utils/labels'

/**
 * Aviso de possíveis fichas duplicadas (mesmo telefone ou NIF). Apresentacional: recebe a ficha aberta,
 * os duplicados e as ações por props.
 */
export default function DuplicateClientsNotice({ client, duplicates, error, onOpenClient, onMoveAccount }) {
  if (error) {
    return (
      <p role="status" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
        {error}
      </p>
    )
  }
  if (duplicates.length === 0) return null

  const anyMovable = duplicates.some((duplicate) => canMoveAppAccount(client, duplicate))

  return (
    <section
      aria-labelledby="duplicates-title"
      className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900"
    >
      <div>
        <h2 id="duplicates-title" className="font-semibold">
          {duplicates.length === 1 ? 'Possível ficha duplicada' : `${duplicates.length} possíveis fichas duplicadas`}
        </h2>
        <p className="mt-1 text-amber-800">
          {anyMovable
            ? 'O cliente pode ter criado conta na App Cliente com outro email. Se for a mesma pessoa, passe a conta da App para esta ficha: a outra fica inativa e o cliente passa a ver aqui as suas piscinas.'
            : 'Confirme se é a mesma pessoa. A conta da App liga-se à ficha pelo email; para passar uma conta da App para a ficha certa, abra a ficha que ainda não tem conta.'}
        </p>
      </div>
      <ul className="space-y-2">
        {duplicates.map((duplicate) => (
          <li
            key={duplicate.id}
            className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-white px-4 py-3 text-slate-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="font-medium text-slate-800">
                {formatClientNumber(duplicate.client_number)} · {duplicate.name || 'Sem nome'}
                {duplicate.is_active === false && <span className="ml-2 text-xs font-normal text-slate-500">(inativo)</span>}
              </p>
              <p className="truncate text-xs text-slate-500">
                {[
                  duplicate.email,
                  formatReasons(duplicateReasons(client, duplicate)),
                  duplicate.user_id ? 'Com conta na App Cliente' : 'Sem conta na App Cliente',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenClient(duplicate.id)}
                className={LINK_BUTTON}
                aria-label={`Abrir a ficha de ${duplicate.name || 'cliente'}`}
              >
                Abrir ficha
              </button>
              {canMoveAppAccount(client, duplicate) && (
                <button type="button" onClick={() => onMoveAccount(duplicate)} className={SECONDARY_BUTTON}>
                  Usar esta ficha para a conta da App
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
