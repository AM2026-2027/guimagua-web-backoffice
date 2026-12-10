import { Link } from 'react-router'
import ErrorAlert from '../../../shared/components/ErrorAlert'
import LoadingSpinner from '../../../shared/components/LoadingSpinner'
import { CARD_CLASS } from '../../../shared/components/uiClasses'
import { formatLisbonDateTime } from '../utils/labels'
import { TELEMETRY_FILTERS, filterTelemetryStatuses, metricTrend, telemetryAgeLabel } from '../utils/telemetry'
import { formatPtNumber } from '../utils/thresholds'

const METRICS = [
  { field: 'ph_level', label: 'pH', unit: '', decimals: 2 },
  { field: 'chlorine_ppm', label: 'Cloro livre', unit: 'ppm', decimals: 2 },
  { field: 'temperature_c', label: 'Temperatura', unit: '°C', decimals: 1 },
  { field: 'salinity_gl', label: 'Salinidade', unit: 'g/L', decimals: 1 },
]

const TREND = {
  up: { symbol: '↑', label: 'a subir' },
  down: { symbol: '↓', label: 'a descer' },
  flat: { symbol: '→', label: 'estável' },
}

function SensorMetric({ metric, telemetry, deviation, stale }) {
  const value = telemetry[metric.field]
  const trend = TREND[metricTrend(telemetry, metric.field)]
  const toneClass = stale
    ? 'border-slate-200 bg-slate-50 text-slate-400'
    : !deviation
      ? 'border-slate-200 bg-slate-50/70 text-slate-800'
      : deviation.severity === 'critical'
        ? 'border-red-200 bg-red-50 text-red-800'
        : 'border-amber-200 bg-amber-50 text-amber-800'
  return (
    <div className={`rounded-lg border px-3 py-2 ${toneClass}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide">{metric.label}</span>
        {deviation && <span className="text-[10px] font-bold uppercase">{deviation.direction === 'low' ? 'Baixo' : 'Alto'}</span>}
      </div>
      <p className="mt-1 text-base font-bold">
        {formatPtNumber(value, metric.decimals)}
        {metric.unit ? ` ${metric.unit}` : ''}
        {trend && (
          <span className="ml-1 text-sm font-semibold" title={`Últimos envios: ${trend.label}`} aria-label={trend.label}>
            {trend.symbol}
          </span>
        )}
      </p>
      {deviation && (
        <p className="mt-0.5 text-[11px]">
          Alvo: {formatPtNumber(deviation.min, 1)}–{formatPtNumber(deviation.max, 1)}
          {metric.unit ? ` ${metric.unit}` : ''}
        </p>
      )}
    </div>
  )
}

/**
 * Valores dos sensores em tempo real (RF-WEB05, D-22), separados dos alertas das leituras manuais (D-12).
 * Atualiza a cada envio; uma piscina sem envios há mais de 30 minutos aparece como "Sem dados".
 */
export default function LiveTelemetryCard({ telemetry, statuses, filter, onFilterChange }) {
  const alertCount = statuses.filter((status) => status.deviations.length > 0).length
  const staleCount = statuses.filter((status) => status.stale).length
  const visible = filterTelemetryStatuses(statuses, filter)

  return (
    <section id="sensores" className={`${CARD_CLASS} scroll-mt-4 p-5 shadow-xs`} aria-labelledby="live-telemetry-heading">
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="live-telemetry-heading" className="text-base font-semibold text-slate-800">
              Sensores em tempo real
            </h2>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-primary ring-1 ring-sky-200">
              Sensor
            </span>
            {alertCount > 0 && (
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700 ring-1 ring-red-200">
                {alertCount} em alerta
              </span>
            )}
            {staleCount > 0 && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
                {staleCount} sem dados
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Valor atual de cada sensor, atualizado a cada envio. As leituras dos técnicos estão no cartão abaixo.
          </p>
        </div>
        <div role="group" aria-label="Filtrar sensores" className="flex flex-wrap gap-1">
          {TELEMETRY_FILTERS.map((option) => {
            const active = filter === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterChange(option.value)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                  active ? 'bg-primary text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {telemetry.loading ? (
        <div className="mt-4">
          <LoadingSpinner label="A ligar aos sensores..." />
        </div>
      ) : telemetry.error ? (
        <div className="mt-4">
          <ErrorAlert message={telemetry.error} />
        </div>
      ) : statuses.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-sm text-slate-500">
          Ainda não há telemetria: o simulador (ou os sensores) ainda não enviou valores.
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/40 p-6 text-center text-sm text-emerald-800">
          {filter === 'stale' ? 'Todos os sensores enviaram valores nos últimos 30 minutos.' : 'Todos os sensores estão dentro dos limiares.'}
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {visible.map(({ telemetry: item, pool, client, stale, ageMinutes, deviations }) => {
            const deviationByField = Object.fromEntries(deviations.map((deviation) => [deviation.key, deviation]))
            const metrics = METRICS.filter((metric) => metric.field !== 'salinity_gl' || Number.isFinite(item.salinity_gl))
            return (
              <li
                key={item.id}
                className={`rounded-xl border p-4 ${
                  stale ? 'border-slate-200 bg-slate-50/60' : deviations.length > 0 ? 'border-red-200 bg-red-50/30' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {pool?.name || pool?.local_address || `Piscina ${item.pool_id ?? item.id}`}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {client?.name ? `${client.name} · ` : ''}
                      {item.source === 'simulator' ? 'Sensor (simulado)' : 'Sensor'} · último envio{' '}
                      {telemetryAgeLabel(ageMinutes)}
                      {item.updated_at ? ` (${formatLisbonDateTime(item.updated_at)})` : ''}
                    </p>
                    {stale && (
                      <p className="mt-1 text-xs font-semibold text-slate-700">
                        Sem dados {telemetryAgeLabel(ageMinutes)}: o sensor (ou o simulador) pode ter parado.
                      </p>
                    )}
                  </div>
                  <Link
                    to={client?.id ? `/clients?client=${client.id}` : '/clients'}
                    className="shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    Ver ficha
                  </Link>
                </div>
                <div className={`mt-3 grid gap-2 ${metrics.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
                  {metrics.map((metric) => (
                    <SensorMetric
                      key={metric.field}
                      metric={metric}
                      telemetry={item}
                      deviation={deviationByField[metric.field]}
                      stale={stale}
                    />
                  ))}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
