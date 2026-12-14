import { useSearchParams } from 'react-router'
import ErrorAlert from '../../../shared/components/ErrorAlert'
import { useReferenceData } from '../hooks/useReferenceData'
import ReportsTabs from '../components/ReportsTabs'
import InterventionsPanel from './InterventionsPanel'
import RoutesPanel from './RoutesPanel'
import StockMovementsPanel from './StockMovementsPanel'
import { REPORT_TABS } from '../utils/labels'

const TAB_VALUES = new Set(REPORT_TABS.map((tab) => tab.value))

/**
 * Separadores "Rotas da equipa" e "Movimentos de stock". Os técnicos e os serviços (listas pequenas) só se leem
 * quando se abre um destes separadores, e uma única vez enquanto se alterna entre os dois.
 */
function TeamPanels({ tab }) {
  const reference = useReferenceData()
  return (
    <div className="space-y-4">
      <ErrorAlert message={reference.error} />
      {tab === 'routes' && <RoutesPanel reference={reference} />}
      {tab === 'stock' && <StockMovementsPanel reference={reference} />}
    </div>
  )
}

/**
 * Relatórios & Histórico (RF-WEB07, US10): intervenções concluídas com o detalhe, rotas diárias da equipa e
 * movimentos de stock. O separador ativo vive no endereço (`?tab=`), sem rota nova.
 * Módulo só de leitura: não grava nada no Firestore.
 */
export default function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requested = searchParams.get('tab')
  const tab = TAB_VALUES.has(requested) ? requested : 'interventions'

  function changeTab(value) {
    const next = new URLSearchParams(searchParams)
    next.set('tab', value)
    setSearchParams(next)
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Módulo de auditoria &amp; registo</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-800">Relatórios Técnicos &amp; Histórico Operacional</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Intervenções concluídas com leituras e detalhe imprimível, rotas diárias da equipa e movimentos de stock,
          com exportação para CSV.
        </p>
      </header>

      <ReportsTabs active={tab} onChange={changeTab} />

      <div id="reports-panel" role="tabpanel" aria-labelledby={`reports-tab-${tab}`}>
        {tab === 'interventions' ? <InterventionsPanel /> : <TeamPanels tab={tab} />}
      </div>
    </div>
  )
}
