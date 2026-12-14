# Requisitos: estado final

Cada requisito da 1.ª entrega (relatório `PWADM_2026AM_Grupo01_entrega1.pdf`), com o texto original, o estado a 14/12/2026, o que foi implementado, o que mudou por decisão, onde está no código e como foi verificado.

Legenda do estado:

| Símbolo | Significado |
|---|---|
| ✅ | Implementado como pedido |
| 🔄 | Implementado, com alterações aprovadas numa decisão |
| ◐ | Parcial: falta uma parte, indicada em "Limitações" |
| ❌ | Não implementado |
| ⛔ | Substituído por outra solução, por decisão |

Abreviaturas: **BO** Backoffice Web · **AG** App Guimágua · **AC** App Cliente · **SIM** simulador. Os PR são do repositório da componente (`AM2026-2027/guimagua-web-backoffice`, `guimagua-app-interna`, `guimagua-app-cliente`, `guimagua-simulador`).

**Testes automáticos:** as apps e o simulador têm testes unitários (AG: 172; AC: 76; SIM: 24), que a CI corre em cada PR, com a verificação das camadas, o lint e o build. O backoffice não tem testes unitários: a CI corre o lint e o build, e os fluxos foram testados à mão contra o Firebase real. O teste completo final das três aplicações está por fazer (guião em `09-testes/`).

---

## Backoffice Web

### RF-WEB01 · Clientes e Piscinas ✅

> Criar, editar, listar e inativar perfis de clientes (nome, morada, telefone, email único) e associar-lhes uma ou mais piscinas (morada local, dimensões, volume m³ e equipamentos instalados).

**Implementado (módulo `clients`):**
- Lista paginada (20 por página) com contadores de clientes ativos e inativos e de piscinas, que também servem de filtro; pesquisa por nome (prefixo, sem acentos), número de cliente, NIF, telefone ou email.
- Criar e editar fichas com nome, email (único, em minúsculas), telefone, morada, código postal, localidade, NIF e notas; número de cliente sequencial atribuído na mesma transação.
- Inativar e reativar (soft delete).
- Várias piscinas por cliente: nome opcional, tipo, morada da instalação, dimensões `CxLxA`, volume (validado contra as dimensões), tratamento, equipamentos (sugestões e texto livre) e notas; inativar e reativar.
- Atividade de cada piscina: últimas visitas e última leitura.
- Fichas duplicadas (D-25): aviso ao criar, lista de possíveis duplicadas na ficha e passagem da conta da App para a ficha certa.
- A ficha pode ser criada também pela App Cliente, no registo (D-08).

**Evidência:** `src/features/clients/`, `src/services/clientsService.js` · BO #8, #25, #111.
**Decisões:** D-02 (modelo), D-08 (conta do cliente), D-25 (duplicados).
**Verificação:** manual contra o Firebase; função `duplicates.js` verificada com `node:assert`.

### RF-WEB02 · Gestão de Técnicos e Credenciais 🔄

> Criar e editar perfis de técnicos e comerciais, definindo as suas aptidões. A criação do perfil deve provisionar automaticamente a conta no Firebase Auth e disparar as credenciais de acesso para as respetivas APPs.

**Implementado (módulo `team`):**
- Lista da equipa com estado de atividade ("Em serviço", "Disponível", "Inativo"), visitas de hoje e contadores que filtram.
- Criar técnicos e comerciais: nome, telemóvel, perfil e especialidades (8 valores). O **username** é gerado do nome e o email da conta é derivado dele.
- A conta do Firebase Auth é criada no browser, numa **instância secundária** do Auth (a sessão do admin não cai).
- **Credenciais:** uma palavra-passe temporária aleatória é mostrada **uma única vez** ao admin, que a entrega ao colaborador; a App Guimágua obriga a mudá-la no primeiro acesso (`must_change_password`).
- Editar, desativar e reativar; repor a palavra-passe (link do Firebase para o email da conta).

**Alterações:** D-08 (contas criadas no backoffice), D-16 (username, palavra-passe temporária, uma só conta `admin`, fora do `team`). "Disparar as credenciais" passou a ser a palavra-passe mostrada ao admin: sem servidor, não há envio por email ou SMS.
**Evidência:** `src/features/team/`, `src/services/userService.js`, `src/config/firebase.js` (`secondaryAuth`) · BO #20, #21 · AG #9 (login por username).
**Limitações:** sem o SDK de administração não se apagam contas do Auth; retirar o acesso = desativar.

### RF-WEB03 · Catálogo e Inventário ✅

> Configurar o catálogo de tipos de serviço (checklists e consumíveis base) e gerir os materiais (inativação/ocultação segura). Calcular o stock projetado e abater automaticamente o stock após serviços concluídos.

**Implementado:**
- **Catálogo (`services-catalog`):** nome, descrição, tipo (manutenção, reparação, vistoria comercial), duração, preço com IVA, checklist ordenável e produtos previstos com quantidades; ativar e desativar; exportação CSV.
- **Inventário (`inventory`):** SKU automático por categoria, unidade, fornecedor, preço com IVA, stock mínimo; stock físico, comprometido e projetado (D-10) com estado (em stock, baixo, sem stock, inativo); ajustes de entrada e saída com motivo, sempre com um movimento de stock na mesma transação; inativar sem apagar e opção para ver os inativos.
- **Abate automático:** a App Guimágua, no fecho da intervenção, desconta o stock físico e acerta o projetado numa só escrita atómica (RNF-TEC02), e regista os movimentos.

**Evidência:** `src/features/services-catalog/`, `src/features/inventory/`, `servicesCatalogService.js`, `inventoryService.js` · BO #10, #14, #24 · AG #12, #13.
**Decisões:** D-10 (stock), D-20 (preços com IVA).

### RF-WEB04 · Agendamento e Prevenção de Conflitos ✅

> O calendário interativo deve permitir agendar intervenções/visitas comerciais, bloqueando ativamente a sobreposição de horários para o mesmo colaborador e alertando para roturas de stock projetado.

**Implementado (módulo `agenda`):**
- Vistas de mês, semana e dia (linha do tempo por colaborador), com impressão do dia.
- Marcar, reagendar e cancelar, cada um numa transação. A duração vem do serviço; o horário é das 08:00 às 19:00 de Lisboa.
- **Sobreposição bloqueada** para o mesmo colaborador; a lista sugere técnicos ou comerciais conforme o tipo de serviço.
- **Alerta de rutura** quando o stock projetado dos produtos previstos não chega; marcar reserva o stock projetado e cancelar devolve-o.
- Marcar a partir de um pedido (D-20) e a partir do dashboard.
- Grava o nome e o preço do serviço e o nome do colaborador na visita (D-23).
- Atualização em tempo real (subscrição ao dia em vista).

**Evidência:** `src/features/agenda/`, `src/services/agendaService.js` · BO #37, #48, #49, #50, #53, #54, #88, #107.

### RF-WEB05 · Dashboard e Alertas 🔄

> Painel com métricas em tempo real e alertas centralizados. Parametrizar os limiares de segurança (ex: pH entre 7.2 e 7.6) que disparam estes avisos.

**Implementado (módulo `dashboard`):**
- Indicadores: pedidos em aberto, intervenções de hoje, clientes ativos, stock crítico e alertas do sensor; agenda de hoje, pedidos recentes, artigos com stock baixo.
- **Alertas das leituras manuais:** a última leitura de cada piscina fora dos limiares (D-12).
- **Sensores em tempo real:** cartão com a telemetria de todas as piscinas, atualizado a cada envio, com os valores fora dos limiares destacados e aviso de "Sem dados há X min" (D-22).
- **Possíveis avarias de sensores:** leituras manuais que diferem do sensor acima da tolerância (D-22).
- **Limiares e tolerâncias** editáveis num modal (D-11, D-22).

**Alterações:** D-11 (documento `settings/alert_thresholds`), D-12 (o que é um alerta), D-22 (telemetria simulada enquanto não há sensores).
**Evidência:** `src/features/dashboard/`, `dashboardService.js` · BO #52, #53, #93, #97 · SIM #1, #2.

### RF-WEB06 · Triagem de Tickets 🔄

> Área dedicada para listar, analisar e alterar o estado (Pendente, Em Análise, Respondido) de pedidos de assistência e aprovação de orçamentos submetidos pelos clientes.

**Implementado (módulo `tickets`):**
- Fila dos pedidos abertos, do mais antigo para o mais recente, paginada, com filtros por categoria e por SLA (24 horas: crítico, atenção, regular) e contadores.
- Estados `pending → in_analysis → responded`, com resposta obrigatória ao cliente; cada transição numa transação que confirma o estado anterior.
- Criar pedidos no backoffice (ex.: por telefone); detalhe com cliente, piscina, histórico de visitas, avarias agrupadas e fotografias.
- **Avarias (D-20):** marcar a visita de diagnóstico; preços do fornecedor e previsão de entrega; envio do orçamento; aceitação ou recusa; pagamento antecipado; marcação da reparação, que fecha o pedido. Impressão do orçamento.
- Exportação CSV.

**Alterações:** D-20 acrescentou o fluxo completo das avarias e do orçamento técnico; a "aprovação de orçamentos" é registada no backoffice (o cliente não aprova na App).
**Evidência:** `src/features/tickets/`, `ticketsService.js`, `ticketPhotosService.js` · BO #58, #78, #88, #106.

### RF-WEB07 · Auditoria e Histórico ◐

> Centralizar o histórico de rotas dos colaboradores, relatórios de intervenção e alterações aos equipamentos da piscina.

**Implementado e visível:**
- **Relatórios (`reports`), em três separadores:**
  - **Intervenções:** lista das intervenções concluídas por período (desde / até), tipo de intervenção (manutenção, reparação, vistoria comercial) e técnico, com pesquisa na página, linhas por página, contadores (intervenções concluídas, PDF disponíveis, leituras físico-químicas), as leituras de cada visita com os valores fora do intervalo destacados, e exportação CSV. "Ver detalhe" abre a intervenção: leituras, consumíveis usados, checklist, notas do técnico (`tech_notes`) e do agendamento (`notes`), check-in e atraso, anomalia reportada e, nas vistorias comerciais, o levantamento com a foto do local e a simulação (D-21); "Imprimir / Guardar PDF" abre o relatório numa janela própria (RF-WEB08).
  - **Rotas da equipa:** as visitas de um colaborador num dia, por ordem de hora, com o check-in e o atraso, e exportação CSV.
  - **Movimentos de stock:** o registo `stock_movements` (entradas e saídas, origem, stock antes e depois, quem fez o ajuste), por período e tipo, com pesquisa, "Carregar mais" e exportação CSV.
- Na ficha do cliente, a atividade de cada piscina; no `team`, a atividade de cada colaborador; no detalhe de um pedido, o histórico das visitas da piscina.
- Os movimentos de stock são gravados (`stock_movements`) em cada ajuste e em cada fecho.

**Problema P-07 (resolvido a 14/12/2026):** o detalhe, a impressão, a rota do dia e os movimentos de stock do PR #55 (e a vistoria do #84) ficaram sem ligação quando o PR #59 substituiu a `ReportsPage.jsx` e o `reportsService.js`. O PR #122 voltou a ligá-los, em separadores, mantendo a lista do #59.

**Problema P-08 (resolvido a 14/12/2026):** em "Notas do técnico", o detalhe e a impressão mostravam as notas do agendamento (`notes`) em vez das notas do técnico (`tech_notes`). O PR #130 mostra as duas, cada uma com o seu rótulo.

**Limitações:**
- No detalhe de uma manutenção ou reparação, o backoffice mostra só **quantas** fotografias há; as fotografias da intervenção e a assinatura não se veem no backoffice (veem-se no relatório da App Cliente). Nas vistorias, a foto do local e a simulação veem-se.
- O filtro por tipo nos Movimentos de stock precisa do índice #16 ([`03-dados/indices.md`](../03-dados/indices.md)).
- As **alterações aos equipamentos da piscina não têm histórico**: a ficha guarda só o estado atual e o `updated_at`. A App Guimágua também não atualiza os equipamentos no fecho (critério da US02 e da US08).

**Evidência:** `src/features/reports/pages/` (`ReportsPage`, `InterventionsPanel`, `RoutesPanel`, `StockMovementsPanel`), `InterventionDetail.jsx`, `reportsService.js` · BO #55, #59, #84, #122, #130.

### RF-WEB08 · Geração de PDFs ⛔

> Compilar os dados das intervenções concluídas num relatório PDF timbrado, armazená-lo no Google Drive e guardar o link no Firestore para a App Cliente.

**Substituído (D-09, D-24):** não há Google Drive nem PDF guardado.
- A App Cliente gera o PDF no telemóvel a partir dos dados da visita (RF-CLI03). **Funciona.**
- O backoffice abre o relatório da intervenção numa janela própria e usa a impressão do browser ("Imprimir / Guardar PDF", no detalhe dos Relatórios, RF-WEB07). Imprime da mesma forma o orçamento técnico e a agenda do dia.
- `appointments.report_pdf_path` fica sempre `null`; o backoffice já não mostra indicações de PDF (P-03, resolvida).

**Evidência:** AC `PdfReportExporter` · AC #14; BO `printReport.js`, `InterventionDetail.jsx` · BO #55, #122.

### RNF-WEB01 · Stack e UI/UX ✅

> React (Tailwind CSS), identidade visual da Guimágua, desktop-first, compatível com tablets e browsers modernos.

React 19, Vite 8, Tailwind CSS 4 com os tokens da Guimágua (`#0B4F6C`, `#083B51`, `#F4F7F9`, D-03), React Router 8. Interface desktop-first, utilizável em ecrãs menores, com etiquetas associadas, `aria-label` e foco visível. Publicado no Firebase Hosting (D-26).
**Limitações:** foi usado sobretudo no Chrome; Firefox, Safari, Edge e tablet entram no teste final.

### RNF-WEB02 · Performance de Listagens ✅

> Listagens pesadas com paginação por cursores no Firestore, renderização inferior a 2 segundos.

Paginação por cursor (`limit` + `startAfter`) nos clientes, pedidos, inventário, consumíveis do catálogo e relatórios; contagens no servidor; leituras por id em blocos de 30 (D-05). Detalhe em [`../03-dados/quotas-custos.md`](../03-dados/quotas-custos.md).
**Limitações:** o tempo de 2 segundos não foi medido formalmente.

---

## App Cliente

### RF-CLI01 · Dashboard de Telemetria 🔄

> Visualizar o estado em tempo real da sua piscina (ou alternar entre várias piscinas), exibindo os parâmetros físico-químicos e a data da próxima visita agendada.

**Implementado (separador Início):** seletor de piscinas (quando há mais do que uma); pH, cloro, temperatura e salinidade em tempo real, com o estado de cada valor face aos limiares do backoffice e cartões de alerta; aviso quando o sensor não envia há mais de 30 minutos; cartão da próxima visita (data, hora e técnico).
**Alterações:** D-22 (valores do simulador até haver sensores).
**Evidência:** `ui/pools/`, `domain/telemetry/`, `FirestoreTelemetryRepository`, `FirestoreVisitRepository` · AC #11.

### RF-CLI02 · Submissão de Pedidos ✅

> Reportar avarias, solicitar orçamentos para remodelações ou pedir visitas técnicas urgentes, anexando fotografias do smartphone.

**Implementado (separador Serviços):** pedidos de avaria (com equipamento), de orçamento e de manutenção, com a opção **urgente** (prioridade alta) e até 3 fotografias (câmara ou galeria, comprimidas até 1,5 MB). As avarias juntam-se ao pedido aberto da piscina (D-20). Lista "Os meus pedidos" com o estado e a resposta da Guimágua. O pedido é gravado antes das fotografias; as que falham podem ser reenviadas.
**Evidência:** `ui/requests/`, `domain/requests/`, `FirestoreTicketRepository`, `FirebasePhotoStorage` · AC #13.

### RF-CLI03 · Arquivo de Relatórios 🔄

> Acesso ao histórico de manutenções realizadas, permitindo consultar ou descarregar os relatórios finais emitidos pelos técnicos.

**Implementado (separador Piscinas):** histórico das visitas concluídas de cada piscina (20 de cada vez; sem as vistorias comerciais); relatório com leituras, checklist, notas, fotografias (antes, depois, extra, assinatura) e **preços com IVA** e total (D-23); "Guardar PDF" e "Partilhar" com o PDF gerado no telemóvel (D-24).
**Alterações:** D-23 (preços no relatório), D-24 (PDF gerado no dispositivo, em vez de descarregado do Drive).
**Evidência:** `ui/reports/`, `domain/reports/`, `FirestoreReportRepository`, `PdfReportExporter` · AC #14 · BO #107 · AG #19.

### RNF-CLI01 · Privacidade e RGPD ◐

> Comunicação cifrada (HTTPS/TLS 1.3); dados pessoais tratados com encriptação e em conformidade com o RGPD.

**Cumprido pela plataforma:** o SDK do Firebase comunica só por HTTPS/TLS; os dados ficam cifrados em repouso nos servidores da Google; as regras do Firestore e do Storage só deixam cada cliente ver os seus dados.
**Limitações:** não há ecrã de consentimento, exportação nem eliminação dos dados pelo próprio cliente; a política de privacidade não está na App.

---

## App Guimágua: técnico

### RF-TEC01 · Rota e Check-in ◐

> Visualizar a rota diária e registar o início do trabalho (Check-in) na morada da piscina.

**Implementado:** agenda do dia com resumo, navegação entre dias, cada visita com morada, cliente, serviço e hora, botões "Abrir no mapa" e "Ligar"; check-in só no dia da visita e sem outra intervenção em curso (passa a `in_progress` com a hora).
**Limitações:** o check-in **não confirma a localização** (não há geofencing); a localização fica nos metadados das fotografias da intervenção.
**Evidência:** `ui/agenda/`, `domain/agenda/`, `StartInterventionUseCase` · AG #10, #11.

### RF-TEC02 · Execução e Leituras ✅

> Validar as tarefas da checklist dinâmica, introduzir as leituras (pH, cloro, temperatura) e discriminar as quantidades de produtos consumidos da carrinha.

**Implementado:** checklist do serviço; leituras de pH, cloro, temperatura e salinidade, validadas pelos intervalos do dicionário de dados e **comparadas com o sensor** (D-22); notas para o relatório; produtos gastos escolhidos do inventário, com quantidades.
**Limitações:** não há stock por viatura; os produtos saem do stock geral.
**Evidência:** `ui/intervention/`, `domain/intervention/`, `domain/consumables/` · AG #11, #12, #17.

### RF-TEC03 · Evidências Fotográficas ✅

> Tirar fotos do estado da piscina ou das reparações, anexando-as ao relatório.

**Implementado:** fotografias "Antes" e "Depois" (obrigatórias) e até 4 extra; assinatura do cliente no ecrã (obrigatória quando o cliente está presente); compressão até 1,5 MB; coordenadas GPS nos metadados; envio em segundo plano com "Tentar de novo". Aparecem no relatório do backoffice e da App Cliente.
**Evidência:** `FirebaseEvidenceRepository`, `PhotoCompressor`, `PhotoRules` · AG #13.

### RF-TEC04 · Reporte de Anomalias no Terreno 🔄

> Sinalizar equipamentos avariados no terreno, encaminhando automaticamente o alerta para o backoffice gerar um orçamento.

**Implementado:** durante uma visita em curso, o técnico reporta avarias (equipamento, descrição, prioridade, até 3 fotografias); ficam agrupadas no pedido de avaria aberto da piscina, que aparece no backoffice. Na **visita de diagnóstico**, o técnico confirma ou não a avaria e monta o **orçamento técnico** com peças, serviços e mão de obra com preço, ou artigos sem preço que o backoffice completa.
**Alterações:** D-20 (fluxo completo, agrupamento, diagnóstico obrigatório, preços com IVA).
**Evidência:** `domain/intervention/AnomalyRules.kt`, `domain/diagnosis/`, `FirebaseAnomalyRepository`, `FirebaseDiagnosisRepository` · AG #14, #16 · BO #78, #106.

### RNF-TEC01 · Persistência Offline ✅

> Trabalhar sem rede; a cache do SDK guarda as leituras e sincroniza as escritas quando a ligação volta.

Cache persistente do Firestore: a agenda, a visita e o catálogo abrem sem rede; check-in, checklist, leituras, produtos e o fecho ficam em fila e sincronizam sozinhos.
**Limitações:** o envio de fotografias e assinaturas precisa de rede (o Storage não tem fila offline): sem rede, ficam com "Tentar de novo"; a simulação por IA também precisa de rede.

### RNF-TEC02 · Integridade Transacional ✅

> O fecho da intervenção, que abate stock e atualiza a ficha da piscina, deve usar `WriteBatch`.

Um só `WriteBatch`: visita concluída, leitura, stock físico e projetado de cada produto (com `increment`) e movimentos de stock.
**Evidência:** `FirestoreClosureRepository`, `CompleteInterventionUseCase` · AG #13, #19.

---

## App Guimágua: comercial

### RF-COM01 · Gestão de Visitas Comerciais ✅

> Visualizar na agenda as visitas de avaliação de novas obras, remodelações ou clientes angariados.

O comercial entra na mesma App Guimágua e vê a sua agenda (as vistorias marcadas no backoffice). O tipo de projeto (obra nova, remodelação, cliente angariado) é registado na vistoria.
**Evidência:** `ui/agenda/`, `ui/survey/` · AG #9, #15.

### RF-COM02 · Levantamento de Requisitos de Obra ✅

> Checklist de vistoria focada na estrutura em vez de parâmetros químicos.

Checklist estrutural do serviço de vistoria (definida no catálogo) e dados da piscina pretendida: forma, medidas aproximadas e o que o cliente pretende. Sem leituras químicas.
**Evidência:** `domain/survey/`, `FirebaseSurveyRepository` · AG #15.

### RF-COM03 · Captura Multimédia para Orçamentação 🔄

> Captura intensiva de fotografias do espaço e notas de voz/texto livres.

**Implementado:** uma **foto do local** (substituível) e a **simulação por IA** da piscina pretendida nesse espaço, para mostrar ao cliente (até 5 por vistoria); notas de texto (até 2000 caracteres).
**Alterações:** D-21 (simulação com o Firebase AI Logic, única exceção às quotas gratuitas).
**Limitações:** uma só foto do local; sem notas de voz.
**No backoffice:** a foto do local, a simulação e o levantamento veem-se no detalhe da vistoria, nos Relatórios (BO #84, ligado no #122).
**Evidência:** `FirebaseSimulationGenerator`, `ui/survey/` · AG #15 · BO #84, #122.

### RNF-COM01 · Otimização Multimédia Automática ✅

> Compressão local agressiva (até 1,5 MB por foto) antes do envio.

Todas as fotografias das duas apps são comprimidas no dispositivo: JPEG, maior lado até 1920 px, qualidade de 85 a 45 até caberem em 1,5 MB. As regras do Storage recusam ficheiros maiores.

---

## Requisitos globais

### RF-GLB01 · Notificações Push bidirecionais ❌

> Usar o FCM: a App Cliente recebe alertas críticos e a App Técnico/Comercial recebe notificações de novos agendamentos urgentes.

**Alterado pela D-17:** sem servidor não há push; a decisão passou a **notificações locais** (App Guimágua: quando a sincronização traz uma visita nova ou alterada; App Cliente: lembretes das visitas).
**Estado:** **nenhuma das apps tem notificações** a 14/12/2026. A App Cliente mostra os alertas da água e a próxima visita quando aberta, e a App Guimágua atualiza a agenda em tempo real, mas sem avisar fora da app.

### RNF-GLB01 · Autenticação Unificada e RBAC 🔄

> Firebase Auth partilhado; encaminhamento por Custom Claims.

Um só Firebase Auth para as três aplicações. O perfil vem de `users/{uid}.role` (D-08, D-18), não de Custom Claims (exigem o SDK de administração). O backoffice só aceita `admin`; a App Guimágua só `technician` e `commercial` ativos, cada um com as suas abas; a App Cliente só `client`, com o email confirmado.

### RNF-GLB02 · Segurança Firestore 🔄

> Regras rígidas que impeçam um cliente de ler os dados de outro, ou um técnico de alterar preços; ficheiros protegidos pela Service Account do Drive.

Regras do Firestore por perfil e por dono (o cliente só vê a própria ficha, piscinas, visitas, leituras e pedidos; o técnico só mexe no stock dos artigos, não nos preços) e regras do Storage no lugar da Service Account (D-09). Publicadas pelo product owner (D-13). Explicação em [`../03-dados/regras-firestore.md`](../03-dados/regras-firestore.md).
**Limitações:** a P-01 (cada técnico ou comercial só altera as suas visitas) e a P-05 (o comercial sem acesso aos pedidos) estão na cópia das regras e testadas no emulador, mas falta publicá-las.

### RNF-GLB03 · Tolerância a Falhas e UX ✅

> Feedback imediato (toasts de sucesso/erro); os formulários não perdem os dados numa submissão falhada.

Mensagens de sucesso e erro em PT-PT nas três aplicações (avisos no backoffice, snackbars e cartões nas apps); os formulários mantêm os dados quando a gravação falha; botões desativados durante a gravação; mensagens próprias para falta de rede, permissões e índices em falta.

### RNF-GLB04 · Armazenamento e Service Account ⛔

> Upload e download de fotografias e PDF via server-to-server com uma Service Account do GCP; sem conta Google para os utilizadores.

**Substituído (D-09):** Firebase Storage, acedido pelo SDK com a sessão do próprio utilizador e protegido pelas regras. O objetivo mantém-se: ninguém precisa de conta Google. A única conta de serviço do projeto é a do simulador (D-22).

---

## Funcionalidades acrescentadas depois da 1.ª entrega

| Funcionalidade | Componentes | Decisão |
|---|---|---|
| Registo do cliente na App, com confirmação do email e ligação automática à ficha do backoffice | AC, BO | D-08 |
| Login da equipa por nome de utilizador e mudança obrigatória da palavra-passe | BO, AG | D-16 |
| Fluxo completo das avarias: agrupamento, diagnóstico, orçamento técnico, fornecedor, decisão, pagamento e reparação | AG, BO, AC | D-20 |
| Simulação da piscina por IA na vistoria comercial | AG, BO | D-21 |
| Simulador de telemetria com anomalias e comparação das leituras manuais com o sensor | SIM, BO, AG, AC | D-22 |
| Preços discriminados no relatório do cliente | AC, BO, AG | D-23 |
| Deteção de fichas duplicadas e passagem da conta da App | BO | D-25 |
| Backoffice publicado no Firebase Hosting | BO | D-26 |

## Resumo

| Estado | Requisitos |
|---|---|
| ✅ Implementado | RF-WEB01, RF-WEB03, RF-WEB04, RNF-WEB01, RNF-WEB02, RF-CLI02, RF-TEC02, RF-TEC03, RNF-TEC01, RNF-TEC02, RF-COM01, RF-COM02, RNF-COM01, RNF-GLB03 (14) |
| 🔄 Com alterações | RF-WEB02, RF-WEB05, RF-WEB06, RF-CLI01, RF-CLI03, RF-TEC04, RF-COM03, RNF-GLB01, RNF-GLB02 (9) |
| ◐ Parcial | RF-WEB07, RNF-CLI01, RF-TEC01 (3) |
| ⛔ Substituído | RF-WEB08, RNF-GLB04 (2) |
| ❌ Não implementado | RF-GLB01 (1) |
