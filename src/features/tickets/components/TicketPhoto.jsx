import { useEffect, useState } from 'react'
import { getTicketPhotoUrl } from '../../../services/ticketPhotosService'

/**
 * Miniatura de uma fotografia do Storage. O clique abre a fotografia num separador novo,
 * onde também se pode descarregar. Uma foto ainda por enviar pela app aparece como indisponível.
 */
export default function TicketPhoto({ path, label }) {
  const [state, setState] = useState({ path: null, url: null, failed: false })

  useEffect(() => {
    let active = true
    getTicketPhotoUrl(path)
      .then((url) => {
        if (active) setState({ path, url, failed: false })
      })
      .catch(() => {
        if (active) setState({ path, url: null, failed: true })
      })
    // Limpeza: ignora a resposta se a fotografia mudar ou o componente sair do ecrã.
    return () => {
      active = false
    }
  }, [path])

  const ready = state.path === path
  const boxClass = 'flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50'

  if (!ready) {
    return (
      <div className={boxClass} role="status" aria-label={`A carregar ${label}`}>
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-primary" />
      </div>
    )
  }

  if (state.failed) {
    return (
      <div className={`${boxClass} p-2 text-center text-xs text-slate-500`} title={path}>
        Fotografia indisponível
      </div>
    )
  }

  return (
    <a
      href={state.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${boxClass} focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`}
      aria-label={`Abrir ${label} num separador novo`}
    >
      <img src={state.url} alt={label} loading="lazy" className="h-full w-full object-cover" />
    </a>
  )
}
