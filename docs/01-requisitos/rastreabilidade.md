# Matriz de rastreabilidade

Liga cada requisito da 1.ª entrega às decisões que o alteraram, ao código que o implementa, aos PR em que entrou e aos testes automáticos que o cobrem. O detalhe de cada requisito está em [`requisitos.md`](requisitos.md).

Abreviaturas: **BO** Backoffice · **AG** App Guimágua · **AC** App Cliente · **SIM** simulador. Os testes são classes JUnit (apps) ou ficheiros `node:test` (simulador); "manual" quer dizer testado à mão contra o Firebase real (o teste completo final está por fazer).

## Requisitos → implementação

| Requisito | Estado | Decisões | Componente e código | PR | Testes automáticos |
|---|---|---|---|---|---|
| RF-WEB01 Clientes e piscinas | ✅ | D-02, D-08, D-25 | BO `features/clients`, `clientsService.js` | BO #8, #25, #111 | Manual |
| RF-WEB02 Técnicos e credenciais | 🔄 | D-08, D-16 | BO `features/team`, `userService.js`; AG `domain/auth` | BO #20, #21; AG #9, #18 | AG `StaffCredentialsTest`, `SignInUseCaseTest`, `ChangePasswordUseCaseTest`, `PasswordRulesTest` |
| RF-WEB03 Catálogo e inventário | ✅ | D-10, D-20 | BO `features/services-catalog`, `features/inventory`; AG fecho | BO #10, #14, #24; AG #12, #13 | AG `ClosureRulesTest`, `ConsumableUsageRulesTest` |
| RF-WEB04 Agendamento e conflitos | ✅ | D-10, D-20, D-23 | BO `features/agenda`, `agendaService.js` | BO #37, #48, #49, #50, #53, #54, #88, #107 | Manual |
| RF-WEB05 Dashboard e alertas | 🔄 | D-11, D-12, D-22 | BO `features/dashboard`, `dashboardService.js`; SIM | BO #52, #53, #93, #97; SIM #1, #2 | SIM `model`, `recent`, `config`, `scenarios` |
| RF-WEB06 Triagem de pedidos | 🔄 | D-07, D-20 | BO `features/tickets`, `ticketsService.js` | BO #58, #78, #88, #106 | Manual |
| RF-WEB07 Auditoria e histórico | ◐ | D-21, D-22 | BO `features/reports` (só a lista; detalhe, rotas e stock sem ligação, P-07) | BO #59; #55 e #84 sem ligação | Manual |
| RF-WEB08 Geração de PDF | ⛔ | D-09, D-24 | AC `PdfReportExporter`; BO `printReport.js` (sem ligação, P-07) | AC #14; BO #55 | AC `ReportRulesTest` |
| RNF-WEB01 Stack e UI/UX | ✅ | D-03, D-26 | BO inteiro | BO #1, #3, #17 | CI: lint e build |
| RNF-WEB02 Performance de listagens | ✅ | D-05 | BO `services/*.js` | — | Manual |
| RF-CLI01 Telemetria | 🔄 | D-22 | AC `ui/pools`, `domain/telemetry` | AC #11 | AC `WaterRulesTest`, `LoadPoolsUseCaseTest`, `PoolsUiStateTest`, `RecentParsingTest` |
| RF-CLI02 Pedidos | ✅ | D-20 | AC `ui/requests`, `domain/requests` | AC #13 | AC `RequestRulesTest`, `SubmitRequestUseCaseTest` |
| RF-CLI03 Relatórios | 🔄 | D-23, D-24 | AC `ui/reports`, `domain/reports`; BO agenda; AG fecho | AC #14; BO #107; AG #19 | AC `ReportRulesTest`, `LoadReportUseCaseTest`; AG `ClosureRulesTest` |
| RNF-CLI01 Privacidade e RGPD | ◐ | D-13 | Plataforma Firebase; regras | — | — |
| RF-TEC01 Rota e check-in | ◐ | D-18 | AG `ui/agenda`, `domain/agenda`, `StartInterventionUseCase` | AG #10, #11 | AG `AgendaRulesTest`, `ObserveDayAgendaUseCaseTest`, `StartInterventionUseCaseTest`, `InterventionRulesTest` |
| RF-TEC02 Execução e leituras | ✅ | D-10, D-22 | AG `ui/intervention`, `domain/intervention`, `domain/telemetry` | AG #11, #12, #17 | AG `ReadingRulesTest`, `SensorCheckRulesTest`, `ConsumableUsageRulesTest`, `ObserveInterventionUseCaseTest` |
| RF-TEC03 Evidências fotográficas | ✅ | D-09 | AG `FirebaseEvidenceRepository`, `PhotoRules` | AG #13 | AG `PhotoRulesTest`, `GpsExifTest` |
| RF-TEC04 Anomalias | 🔄 | D-20 | AG `AnomalyRules`, `domain/diagnosis`; BO tickets | AG #14, #16; BO #78, #106 | AG `AnomalyRulesTest`, `ReportAnomalyUseCaseTest`, `DiagnosisRulesTest`, `RegisterDiagnosisUseCaseTest` |
| RNF-TEC01 Offline | ✅ | — | AG `core/di` (cache persistente), repositórios | AG #6, #11 | AG `ObserveInterventionUseCaseTest` |
| RNF-TEC02 Integridade transacional | ✅ | D-10 | AG `FirestoreClosureRepository`, `CompleteInterventionUseCase` | AG #13, #19 | AG `CompleteInterventionUseCaseTest`, `ClosureRulesTest` |
| RF-COM01 Visitas comerciais | ✅ | D-18 | AG `ui/agenda`, `ui/survey` | AG #9, #15 | AG `AccessDecisionTest`, `HomeTabsTest` |
| RF-COM02 Levantamento de obra | ✅ | D-21 | AG `domain/survey` | AG #15 | AG `SurveyRulesTest`, `SurveyUseCasesTest` |
| RF-COM03 Captura multimédia | 🔄 | D-21 | AG `FirebaseSimulationGenerator`, `ui/survey`; BO reports | AG #15; BO #84 (sem ligação, P-07) | AG `SurveyRulesTest` |
| RNF-COM01 Compressão | ✅ | D-09 | AG e AC `PhotoCompressor` | AG #13; AC #13 | AG `PhotoRulesTest` |
| RF-GLB01 Notificações | ❌ | D-17 | — | — | — |
| RNF-GLB01 RBAC | 🔄 | D-08, D-18 | BO `features/auth`; AG `domain/auth`; AC `domain/auth` | BO #3; AG #9; AC #10 | AG `AccessDecisionTest`, `ResolveSessionUseCaseTest`; AC `SessionRulesTest`, `UserRoleTest`, `ResolveSessionUseCaseTest` |
| RNF-GLB02 Segurança | 🔄 | D-09, D-13 | Regras do Firestore e do Storage (consola) | — | Manual (Rules Playground) |
| RNF-GLB03 Feedback e formulários | ✅ | — | Três aplicações (`Notice`, `ErrorAlert`, mensagens das apps) | — | AC `BillingFormTest`, `AccountUseCasesTest` |
| RNF-GLB04 Armazenamento | ⛔ | D-09 | Firebase Storage | — | — |

## User stories → requisitos

As user stories do MVP (card #14, em [`_arquivo/trello/01-requisitos/user-stories-mvp/`](../_arquivo/trello/01-requisitos/user-stories-mvp/README.md)) e o estado dos critérios de aceitação:

| US | Título | Requisitos | Critérios cumpridos | Em falta |
|---|---|---|---|---|
| US01 | Registo de cliente | RF-WEB01 | Nome, morada, telefone e email; email único; aviso de sucesso e abertura da ficha criada | — |
| US02 | Ficha e equipamentos da piscina | RF-WEB01, RF-WEB07 | Várias piscinas; dimensões, volume e equipamentos | Histórico das alterações aos equipamentos e atualização pelos técnicos |
| US03 | Gestão de consumíveis | RF-WEB03 | Nome, categoria, unidade e preço; inativar sem apagar; ver os inativos | — |
| US04 | Gestão da equipa técnica | RF-WEB02 | Nome, contacto e especialidades; credenciais temporárias geradas | — |
| US05 | Tipos de serviço | RF-WEB03 | Título e tarefas da checklist; reordenar; produtos associados | — |
| US06 | Marcação de visitas | RF-WEB04 | Cliente, piscina, serviço, data e hora; bloqueio de sobreposição; aviso de stock projetado; atualização imediata da agenda | Marcação pelo cliente ou por algoritmo (fora de âmbito: o cliente pede pela App e o backoffice marca) |
| US07 | Resposta a pedidos da App | RF-WEB06 | Pedidos pendentes do mais antigo para o mais recente; estados Pendente → Em análise → Respondido | — |
| US08 | Execução do serviço | RF-TEC02, RNF-TEC02 | Checklist; leituras válidas obrigatórias; produtos e quantidades; estado "Concluído" | Atualização dos equipamentos da piscina no fecho |
| US09 | Controlo e abate de stock | RF-WEB03 | Stock físico; stock projetado = físico − comprometido; abate automático no fecho | — |
| US10 | Histórico de intervenções | RF-WEB07 | Atividade da piscina na ficha do cliente; lista das intervenções com as leituras em Relatórios; relatório completo com fotografias e produtos na App Cliente | Detalhe com fotografias e produtos no backoffice (código sem ligação, P-07) |

## Decisões → requisitos afetados

| Decisão | Requisitos |
|---|---|
| D-01 (só backoffice na web) | — (retira o portal web do cliente) |
| D-02, D-07 (modelo, enums) | Todos |
| D-05 (leituras) | RNF-WEB02 |
| D-08 (contas da equipa e do cliente) | RF-WEB02, RNF-GLB01, RF-WEB01 |
| D-09 (Storage) | RF-WEB08, RF-TEC03, RNF-GLB02, RNF-GLB04 |
| D-10 (stock) | RF-WEB03, RF-WEB04, RNF-TEC02 |
| D-11, D-12 (limiares e alertas) | RF-WEB05, RF-CLI01 |
| D-13 (regras) | RNF-GLB02 |
| D-16 (username, palavra-passe temporária) | RF-WEB02 |
| D-17 (notificações locais) | RF-GLB01 |
| D-18 (RBAC por `role`) | RNF-GLB01 |
| D-19 (sem compras) | — (retira o checkout da App Cliente) |
| D-20 (avarias e orçamento técnico) | RF-TEC04, RF-WEB06, RF-CLI02 |
| D-21 (simulação por IA) | RF-COM01, RF-COM02, RF-COM03 |
| D-22 (telemetria simulada) | RF-WEB05, RF-CLI01, RF-TEC02 |
| D-23 (preços no relatório) | RF-CLI03 |
| D-24 (PDF no dispositivo) | RF-WEB08, RF-CLI03 |
| D-25 (fichas duplicadas) | RF-WEB01 |
