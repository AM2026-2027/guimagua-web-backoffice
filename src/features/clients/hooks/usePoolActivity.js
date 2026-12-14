import { useEffect, useState } from 'react'
import { getLatestPoolReading, getPoolTelemetry, listRecentAppointmentsByPool } from '../../../services/clientsService'
import { getClientsErrorMessage } from '../utils/errors'

const EMPTY_ACTIVITY = { key: null, appointments: [], reading: null, telemetry: null, telemetryError: false, fetchedAt: 0, error: '' }

/**
 * Atividade da piscina selecionada (só leitura): últimos agendamentos, última leitura físico-química e
 * telemetria do sensor (D-22). Uma falha na telemetria (ex.: regras ainda por publicar) não esconde o resto.
 * `fetchedAt` é o momento da leitura e serve de "agora" para separar visitas futuras e passadas
 * sem chamar Date.now() durante a renderização.
 */
export function usePoolActivity(poolId) {
  const [activity, setActivity] = useState(EMPTY_ACTIVITY)

  useEffect(() => {
    if (!poolId) return undefined
    let ignore = false
    async function load() {
      try {
        const [appointments, reading, telemetryResult] = await Promise.all([
          listRecentAppointmentsByPool(poolId),
          getLatestPoolReading(poolId),
          getPoolTelemetry(poolId).then(
            (telemetry) => ({ telemetry, telemetryError: false }),
            (error) => {
              console.error(error)
              return { telemetry: null, telemetryError: true }
            },
          ),
        ])
        if (!ignore) {
          setActivity({ key: poolId, appointments, reading, ...telemetryResult, fetchedAt: Date.now(), error: '' })
        }
      } catch (error) {
        console.error(error)
        if (!ignore) {
          setActivity({
            ...EMPTY_ACTIVITY,
            key: poolId,
            error: getClientsErrorMessage(error, 'Não foi possível carregar a atividade da piscina.'),
          })
        }
      }
    }
    load()
    // Limpeza: ao trocar de separador, a resposta da piscina anterior é ignorada.
    return () => {
      ignore = true
    }
  }, [poolId])

  const loading = Boolean(poolId) && activity.key !== poolId
  return loading || !poolId ? { ...EMPTY_ACTIVITY, loading } : { ...activity, loading: false }
}
