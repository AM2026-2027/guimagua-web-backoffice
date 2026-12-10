import { Link } from 'react-router'
import { CARD_CLASS } from '../../../shared/components/uiClasses'
import { formatLisbonDateTime, formatRelativeAge, readingSourceLabel } from '../utils/labels'
import { formatPtNumber } from '../utils/thresholds'

// Valores comparados (D-22): campo da leitura e da telemetria, nome em `telemetry_check.metrics` e casas decimais.
const METRICS = [
  { metric: 'ph', field: 'ph_level', label: 'pH', unit: '', decimals: 2 },
  { metric: 'chlorine', field: 'chlorine_ppm', label: 'Cloro livre', unit: 'ppm', decimals: 2 },
  { metric: 'temperature', field: 'temperature_c', label: 'Temperatura', unit: '°C', decimals: 1 },
  { metric: 'salinity', field: 'salinity_gl', label: 'Salinidade', unit: 'g/L', decimals: 1 },
]

function withUnit(value, unit, decimals) {
  if (value === null || value === undefined) return '—'
  return `${formatPtNumber(value, decimals)}${unit ? ` ${unit}` : ''}`
}

/**
 * Possíveis avarias de sensores (D-22): leituras manuais que ficaram longe da telemetria no fecho da intervenção.
 * Cada linha mostra a leitura manual e a do sensor lado a lado, com a origem identificada.
 */
export default function SensorMismatchCard({ readings, poolsById, clientsById, staffById }) {
  return (
    <section className={`${CARD_CLASS} p-5 shadow-xs`} aria-labelledby="sensor-mismatch-heading">
      <div className="border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 id="sensor-mismatch-heading" className="text-base font-semibold text-slate-800">
            Possíveis avarias de sensores
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              readings.length > 0 ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200' : 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
            }`}
          >
            {readings.length}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Leituras do técnico mais afastadas do sensor do que as tolerâncias configuradas nos limiares.
        </p>
      </div>

      {readings.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-6 text-center text-sm text-emerald-800">
          Nas leituras recentes, os valores do técnico batem certo com os sensores.
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {readings.map((reading) => {
            const pool = poolsById[reading.pool_id] ?? null
            const client = pool?.client_id ? (clientsById[pool.client_id] ?? null) : null
            const check = reading.telemetry_check ?? {}
            const sensor = check.telemetry ?? {}
            const mismatched = new Set(check.metrics ?? [])
            return (
              <li key={reading.id} className="rounded-xl border border-amber-200 bg-amber-50/40 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {pool?.name || pool?.local_address || `Piscina ${reading.pool_id}`}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {client?.name ? `${client.name} · ` : ''}
                      Leitura {formatRelativeAge(reading.timestamp)} ({formatLisbonDateTime(reading.timestamp)})
                    </p>
                  </div>
                  <Link
                    to={client?.id ? `/clients?client=${client.id}` : '/clients'}
                    className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    Ver ficha
                  </Link>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-slate-500">
                      <tr>
                        <th scope="col" className="py-1 pr-3 font-medium">
                          Valor
                        </th>
                        <th scope="col" className="py-1 pr-3 font-medium">
                          {readingSourceLabel(reading, staffById)}
                        </th>
                        <th scope="col" className="py-1 pr-3 font-medium">
                          Sensor
                          {sensor.updated_at ? ` (${formatLisbonDateTime(sensor.updated_at)})` : ''}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-800">
                      {METRICS.filter(({ field }) => reading[field] !== null && reading[field] !== undefined).map(
                        ({ metric, field, label, unit, decimals }) => {
                          const isOff = mismatched.has(metric)
                          return (
                            <tr key={metric} className={isOff ? 'font-semibold text-amber-900' : ''}>
                              <th scope="row" className="py-1 pr-3 font-medium">
                                {label}
                                {isOff && <span className="ml-1 text-[10px] uppercase">Diferente</span>}
                              </th>
                              <td className="py-1 pr-3">{withUnit(reading[field], unit, decimals)}</td>
                              <td className="py-1 pr-3">{withUnit(sensor[field], unit, decimals)}</td>
                            </tr>
                          )
                        },
                      )}
                    </tbody>
                  </table>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
