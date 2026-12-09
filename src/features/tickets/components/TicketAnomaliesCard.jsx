import { CARD_CLASS } from '../../../shared/components/uiClasses'
import { equipmentLabel, reporterLabel } from '../utils/anomalies'
import { formatTicketDateTime, ticketPriorityLabel } from '../utils/labels'
import TicketPhoto from './TicketPhoto'

/** Avarias agrupadas no pedido (D-20), com as fotografias de cada uma. */
export default function TicketAnomaliesCard({ anomalies, loosePhotoPaths }) {
  return (
    <section className={`${CARD_CLASS} p-5`} aria-labelledby="ticket-anomalies-title">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 id="ticket-anomalies-title" className="font-semibold text-slate-800">
          Avarias reportadas
        </h2>
        <span className="text-xs text-slate-500">
          {anomalies.length === 1 ? '1 avaria' : `${anomalies.length} avarias`}
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        As avarias da mesma piscina ficam neste pedido até à visita técnica de diagnóstico.
      </p>

      <ol className="mt-4 space-y-3">
        {anomalies.map((anomaly, index) => (
          <li key={anomaly.key} className="rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium text-slate-800">
                {index + 1}. {equipmentLabel(anomaly.equipment)}
              </h3>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                  anomaly.priority === 'high' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Urgência: {ticketPriorityLabel(anomaly.priority)}
              </span>
              <span className="ml-auto text-xs text-slate-500">
                {reporterLabel(anomaly.reporterRole)}
                {anomaly.reportedAt ? ` · ${formatTicketDateTime(anomaly.reportedAt)}` : ''}
              </span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{anomaly.description}</p>
            {anomaly.photoPaths.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`Fotografias da avaria ${index + 1}`}>
                {anomaly.photoPaths.map((path, photoIndex) => (
                  <li key={path}>
                    <TicketPhoto path={path} label={`fotografia ${photoIndex + 1} da avaria ${index + 1}`} />
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>

      {loosePhotoPaths.length > 0 && <TicketPhotosList paths={loosePhotoPaths} title="Outras fotografias do pedido" />}
    </section>
  )
}

/** Fotografias do pedido, sem avaria associada. */
export function TicketPhotosList({ paths, title }) {
  return (
    <div className="mt-4">
      <h3 className="text-sm font-medium text-slate-700">{title}</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {paths.map((path, index) => (
          <li key={path}>
            <TicketPhoto path={path} label={`fotografia ${index + 1} do pedido`} />
          </li>
        ))}
      </ul>
    </div>
  )
}
