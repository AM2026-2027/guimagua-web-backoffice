import SurveyPhoto from './SurveyPhoto'
import { formatDimensions, getSurvey, getSurveyPhotoPaths, poolShapeLabel, projectTypeLabel } from '../utils/survey'

/** Bloco "Vistoria comercial" do detalhe (D-21): dados do levantamento, foto do local e simulação. */
export default function SurveyDetails({ appointment }) {
  const survey = getSurvey(appointment)
  const photos = getSurveyPhotoPaths(appointment)

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Vistoria comercial</h3>
      <dl className="grid gap-3 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-slate-500">Tipo de projeto</dt>
          <dd className="font-medium text-slate-800">{projectTypeLabel(survey.projectType)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Forma da piscina</dt>
          <dd className="font-medium text-slate-800">{poolShapeLabel(survey.poolShape)}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Medidas aproximadas</dt>
          <dd className="font-medium text-slate-800">{formatDimensions(survey)}</dd>
        </div>
        <div className="sm:col-span-3">
          <dt className="text-slate-500">O que o cliente pretende</dt>
          <dd className="whitespace-pre-line text-slate-700">{survey.clientWishes || '—'}</dd>
        </div>
      </dl>
      <div className="grid gap-4 sm:grid-cols-2">
        <SurveyPhoto path={photos.site} label="Foto do local" emptyText="Sem foto do local." />
        <SurveyPhoto path={photos.simulation} label="Simulação (IA)" emptyText="Sem simulação guardada." />
      </div>
      <p className="text-xs text-slate-500">
        A simulação é gerada por IA a partir da foto do local e é apenas ilustrativa. Clique numa imagem para a abrir ou descarregar.
      </p>
    </section>
  )
}
