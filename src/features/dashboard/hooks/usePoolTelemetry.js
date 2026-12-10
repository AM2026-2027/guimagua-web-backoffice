import { useEffect, useRef, useState } from 'react'
import { getPoolsWithClients, subscribePoolTelemetry } from '../../../services/dashboardService'
import { getDashboardErrorMessage } from '../utils/labels'

const CLOCK_TICK_MS = 60_000

/**
 * Telemetria das piscinas em tempo real (RF-WEB05, D-22). Ouve `pool_telemetry` enquanto o dashboard está
 * aberto, lê uma vez o nome de cada piscina nova e mantém um relógio de minuto a minuto para detetar as
 * piscinas sem envios recentes. `nowMs` vem dos callbacks, para não chamar Date.now() durante a renderização.
 */
export function usePoolTelemetry() {
  const [state, setState] = useState({ items: [], loading: true, error: '', receivedAt: 0 })
  const [names, setNames] = useState({ poolsById: {}, clientsById: {} })
  const [tick, setTick] = useState(0)
  const requestedPools = useRef(new Set())

  useEffect(() => {
    const unsubscribe = subscribePoolTelemetry(
      (items) => setState({ items, loading: false, error: '', receivedAt: Date.now() }),
      (error) => {
        console.error(error)
        setState((prev) => ({
          ...prev,
          loading: false,
          error: getDashboardErrorMessage(error, 'Não foi possível receber a telemetria das piscinas.'),
        }))
      },
    )
    const timer = setInterval(() => setTick(Date.now()), CLOCK_TICK_MS)
    return () => {
      unsubscribe()
      clearInterval(timer)
    }
  }, [])

  // Nomes das piscinas e dos clientes: só os que ainda não foram pedidos.
  useEffect(() => {
    const requested = requestedPools.current
    const missing = state.items
      .map((item) => item.pool_id ?? item.id)
      .filter((id) => id && !requested.has(id))
    if (missing.length === 0) return undefined
    missing.forEach((id) => requested.add(id))
    let ignore = false
    let done = false
    getPoolsWithClients(missing)
      .then((result) => {
        done = true
        if (ignore) return
        setNames((prev) => ({
          poolsById: { ...prev.poolsById, ...result.poolsById },
          clientsById: { ...prev.clientsById, ...result.clientsById },
        }))
      })
      .catch((error) => {
        // Sem nomes, as linhas mostram o id da piscina; tenta de novo no próximo envio.
        done = true
        console.error(error)
        missing.forEach((id) => requested.delete(id))
      })
    return () => {
      ignore = true
      // Pedido cancelado a meio (ex.: o efeito corre outra vez): estas piscinas voltam a ser pedidas.
      if (!done) missing.forEach((id) => requested.delete(id))
    }
  }, [state.items])

  return {
    items: state.items,
    loading: state.loading,
    error: state.error,
    poolsById: names.poolsById,
    clientsById: names.clientsById,
    nowMs: Math.max(state.receivedAt, tick),
  }
}
