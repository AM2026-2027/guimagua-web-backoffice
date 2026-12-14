import { useEffect, useState } from 'react'
import { getAppointmentPhotoUrl } from '../../../services/reportsService'

/**
 * Endereço de uma fotografia do agendamento no Storage. Sem caminho, não faz pedidos.
 * Devolve `{ url, loading, failed }`; uma foto ainda por enviar pela app fica `failed`.
 */
export function useAppointmentPhotoUrl(path) {
  const [state, setState] = useState({ path: null, url: null, failed: false })

  useEffect(() => {
    if (!path) return undefined
    let ignore = false
    getAppointmentPhotoUrl(path)
      .then((url) => {
        if (!ignore) setState({ path, url, failed: false })
      })
      .catch(() => {
        if (!ignore) setState({ path, url: null, failed: true })
      })
    // Limpeza: ignora a resposta se a fotografia mudar ou o componente sair do ecrã.
    return () => {
      ignore = true
    }
  }, [path])

  if (!path) return { url: null, loading: false, failed: false }
  if (state.path !== path) return { url: null, loading: true, failed: false }
  return { url: state.url, loading: false, failed: state.failed }
}
