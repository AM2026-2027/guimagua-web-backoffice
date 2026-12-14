# Relatórios & Histórico

**Rota:** `/reports` (`?tab=interventions|routes|stock`) · **Grupo:** A · **Pasta:** `src/features/reports/` · **Serviço:** `reportsService.js` · **Requisitos:** RF-WEB07, RF-WEB08, RF-COM03 · US10 · **Decisões:** D-09, D-21, D-22, D-23, D-24 · **PR:** #55, #59, #84, #122 · **Protótipo:** nenhum (o card #127 não tinha)

Histórico e auditoria: intervenções concluídas, rota de cada colaborador e movimentos de stock.

> **História do módulo (P-07):** o PR #55 trouxe o detalhe, as rotas e o stock. O PR #59, de outra implementação, substituiu a página e o serviço uma hora depois, e esses ecrãs ficaram sem ligação até 14/12/2026. O PR #122 voltou a ligá-los em separadores, mantendo a lista do #59.

## Separador Intervenções

| Elemento | Comportamento |
|---|---|
| Período | "Desde" e "Até" (datas) |
| Filtros | Tipo de intervenção (Manutenção, Reparação, Vistoria comercial), técnico; pesquisa na página (ID, cliente, piscina ou técnico); linhas por página |
| Estatísticas | Intervenções concluídas, PDF disponíveis (sempre 0, pendente P-03), leituras físico-químicas no período |
| Lista | ID, data e hora, cliente e instalação, técnico, tipo, leituras (pH, Cl, Temp., Sal., com os valores fora do intervalo válido destacados; sem leituras, "Sem leituras registadas", e as notas ficam só no detalhe), estado |
| "Ver detalhe" | Abre o relatório da intervenção (abaixo) |
| CSV | As linhas da página |

**Relatório da intervenção** (`InterventionDetail`, numa janela modal): cliente e piscina, técnico (ou comercial), estado, check-in com o atraso face à hora marcada (destacado acima de 15 min), o aviso "O técnico reportou uma anomalia nesta intervenção."; as leituras dessa visita; os consumíveis (nome, quantidade, unidade); a checklist; as "Notas do técnico" (`tech_notes`, escritas na App Guimágua) e as "Notas do agendamento" (`notes`, escritas no backoffice), com "—" quando estão vazias (P-08, resolvida); o **número** de fotografias registadas. Nas vistorias comerciais, em vez das leituras e consumíveis: tipo de projeto, forma da piscina, medidas aproximadas, o que o cliente pretende, e as imagens da foto do local e da simulação (D-21). **"Imprimir / Guardar PDF"** abre o relatório numa janela própria e chama a impressão do browser (D-24); na vistoria, a impressão leva só o texto do levantamento ("Registada", "Guardada").

## Separador Rotas da equipa

Escolhe-se um colaborador e um dia (com setas para o dia anterior e o seguinte). Mostra as visitas por ordem de hora, com a hora prevista, a hora do check-in e o **atraso em minutos**, o cliente, a piscina, o serviço e o estado. Exporta CSV.

## Separador Movimentos de stock

Período, tipo ("Entradas e saídas", "Só entradas", "Só saídas") e pesquisa. Cada linha: data, artigo, tipo, quantidade, unidade, stock antes → depois, origem (Stock inicial, Ajuste no backoffice, Intervenção) e motivo. 25 por página, com "Carregar mais". Exporta CSV.

## Dados

| Operação | Consulta | Índice |
|---|---|---|
| Lista | `appointments where status == completed`, período em `date` (+ `tech_id`, + `service_id in`) `orderBy date desc` | `status`+`date` e variantes (já existem) |
| Contagens | `getCountFromServer` com os mesmos filtros; `pool_readings` no período | |
| Detalhe | `pool_readings where appointment_id ==`; `consumables` por id (blocos de 30); `getDownloadURL` da foto do local e da simulação (vistorias) | Simples |
| Rota | `appointments where tech_id ==`, dia em `date`, `orderBy date asc`; `pools` e `clients` por id | `tech_id`+`date` (já existe) |
| Movimentos | `stock_movements`, período em `created_at` (+ `type ==`) `orderBy created_at desc limit 25` | **`type`+`created_at`↓: criar na consola** (sem ele, os filtros "Só entradas" e "Só saídas" falham) |
| Referências | `users` (técnicos e comerciais) e `services`, lidos só ao abrir Rotas ou Stock | |

## Ficheiros

- `pages/`: `ReportsPage` (separadores pelo `?tab=`), `InterventionsPanel`, `RoutesPanel`, `StockMovementsPanel`.
- `components/`: `ReportsTabs`, `ReportsPeriodBar`, `ReportsToolbar`, `ReportsStats`, `ReportsTable`, `ReportsPagination`, `ReportsArchiveNotice`, `InterventionDetail`, `SurveyDetails`, `SurveyPhoto`, `RouteDayView`, `StockMovementsTable`, `PeriodFields`, `ExportCsvButton`, `StatusPill`.
- `hooks/`: `useReports`, `useInterventionDetail`, `useTeamRoute`, `useStockMovements`, `useReferenceData`, `useAppointmentPhotoUrl`, `locationLookups`.
- `utils/`: `printReport.js`, `interventions.js`, `survey.js`, `csv.js`, `labels.js`, `dateRange.js`, `dates.js`, `readingValidation.js`, `search.js`, `errors.js`.

## Limitações

- O PDF não é guardado (D-24): imprime-se quando é preciso. O contador "PDF disponíveis" e a coluna do CSV ficam sempre vazios (P-03).
- Não há histórico das alterações aos equipamentos da piscina (RF-WEB07).
- Nas manutenções e reparações, as fotografias e a assinatura não se veem no backoffice (só o número); veem-se no relatório da App Cliente.
- A P-07 e a P-08 ainda não foram testadas com login (fica para o teste final).
