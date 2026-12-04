import { CARD_CLASS, LINK_BUTTON, LINK_DANGER_BUTTON } from '../../../shared/components/uiClasses'
import { ACTIVITY_STATUS, initialsOf, roleLabel, specialtyLabel } from '../utils/labels'
import { activityStatus } from '../utils/activity'

function VisitsToday({ summary, loaded }) {
  if (!loaded) return <span className="text-xs text-slate-400">A carregar...</span>
  if (!summary || summary.total === 0) return <span className="text-xs text-slate-400">Sem visitas hoje</span>
  const percent = Math.round((summary.completed / summary.total) * 100)
  return (
    <div className="w-32">
      <div className="text-xs font-medium text-slate-700">
        {summary.completed} / {summary.total} concluídas
      </div>
      <div
        className="mt-1 h-1.5 rounded-full bg-slate-100"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={summary.total}
        aria-valuenow={summary.completed}
        aria-label="Visitas concluídas hoje"
      >
        <div className="h-1.5 rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

/** Tabela apresentacional da equipa. `currentUid` assinala a própria conta e bloqueia a sua desativação. */
export default function TeamTable({ users, currentUid, activity, onEdit, onToggleActive, onResetPassword }) {
  return (
    <div className={`${CARD_CLASS} overflow-x-auto`}>
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <caption className="sr-only">Equipa interna</caption>
        <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3">Colaborador</th>
            <th scope="col" className="px-4 py-3">Utilizador / Telemóvel</th>
            <th scope="col" className="px-4 py-3">Especialidades</th>
            <th scope="col" className="px-4 py-3">Estado</th>
            <th scope="col" className="px-4 py-3">Visitas hoje</th>
            <th scope="col" className="px-4 py-3 text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {users.map((user) => {
            const isSelf = user.id === currentUid
            const active = user.is_active !== false
            const summary = activity.byTech.get(user.id)
            const status = ACTIVITY_STATUS[activityStatus(user, summary)]
            const specialties = Array.isArray(user.specialties) ? user.specialties : []
            return (
              <tr key={user.id} className={active ? '' : 'bg-slate-50/60 text-slate-500'}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary"
                    >
                      {initialsOf(user.name)}
                    </span>
                    <div>
                      <div className="font-medium text-slate-800">
                        {user.name || '—'}
                        {isSelf && <span className="ml-2 text-xs font-normal text-slate-500">(você)</span>}
                      </div>
                      <div className="text-xs text-slate-500">{roleLabel(user.role)}</div>
                      {user.must_change_password && (
                        <div className="mt-1 inline-block rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-800 ring-1 ring-amber-200">
                          Tem de mudar a palavra-passe
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-mono text-slate-700">{user.username || '—'}</div>
                  <div className="text-xs text-slate-500">{user.phone || '—'}</div>
                </td>
                <td className="px-4 py-3">
                  {specialties.length === 0 ? (
                    <span className="text-xs text-slate-400">—</span>
                  ) : (
                    <ul className="flex max-w-xs flex-wrap gap-1" aria-label="Especialidades">
                      {specialties.slice(0, 2).map((value) => (
                        <li key={value} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                          {specialtyLabel(value)}
                        </li>
                      ))}
                      {specialties.length > 2 && (
                        <li className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">+{specialties.length - 2}</li>
                      )}
                    </ul>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${status.className}`}>
                    <span aria-hidden="true">•</span>
                    {status.label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <VisitsToday summary={summary} loaded={activity.loaded} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => onEdit(user)}
                      className={LINK_BUTTON}
                      aria-label={`Editar ${user.name}`}
                      title="Editar"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16z" />
                      </svg>
                    </button>
                    {active && (
                      <button
                        type="button"
                        onClick={() => onResetPassword(user)}
                        className={LINK_BUTTON}
                        aria-label={`Repor palavra-passe de ${user.name}`}
                        title="Repor palavra-passe"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <path d="M14.5 6.5a5 5 0 1 0-1.6 7.2L20 21h2v-3h-3v-3h-3l-2.1-2.1a5 5 0 0 0 .6-6.4Z" />
                          <circle cx="8" cy="8" r="1" />
                        </svg>
                      </button>
                    )}
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => onToggleActive(user)}
                        className={active ? LINK_DANGER_BUTTON : LINK_BUTTON}
                        aria-label={`${active ? 'Desativar' : 'Reativar'} ${user.name}`}
                        title={active ? 'Desativar' : 'Reativar'}
                      >
                        {active ? (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                            aria-hidden="true"
                          >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <line x1="18" y1="8" x2="23" y2="13" />
                            <line x1="23" y1="8" x2="18" y2="13" />
                          </svg>
                        ) : (
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                            aria-hidden="true"
                          >
                            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                            <circle cx="9" cy="7" r="4" />
                            <path d="M19 8v6" />
                            <path d="M16 11h6" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
