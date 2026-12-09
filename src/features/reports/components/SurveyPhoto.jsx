import { useAppointmentPhotoUrl } from '../hooks/useAppointmentPhotoUrl'

/**
 * Fotografia da vistoria (Storage, D-09) em tamanho médio. O clique abre-a num separador novo, onde
 * também se pode descarregar. Sem caminho, mostra `emptyText`; se o ficheiro não existir, "indisponível".
 */
export default function SurveyPhoto({ path, label, emptyText }) {
  const photo = useAppointmentPhotoUrl(path)
  const boxClass = 'flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50'
  let content

  if (!path) {
    content = <div className={`${boxClass} p-3 text-center text-sm text-slate-500`}>{emptyText}</div>
  } else if (photo.loading) {
    content = (
      <div className={boxClass} role="status" aria-label={`A carregar ${label}`}>
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-primary" />
      </div>
    )
  } else if (photo.failed) {
    content = (
      <div className={`${boxClass} p-3 text-center text-sm text-slate-500`} title={path}>
        Fotografia indisponível
      </div>
    )
  } else {
    content = (
      <a
        href={photo.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`${boxClass} focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`}
        aria-label={`Abrir ${label} num separador novo`}
      >
        <img src={photo.url} alt={label} loading="lazy" className="h-full w-full object-cover" />
      </a>
    )
  }

  return (
    <figure className="space-y-1">
      {content}
      <figcaption className="text-xs font-medium text-slate-600">{label}</figcaption>
    </figure>
  )
}
