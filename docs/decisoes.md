# Decisões do projeto

Registo das decisões tomadas e das que estão pendentes. Quando um agente encontrar uma pendente relevante para a tarefa, deve indicá-la no plano e não avançar nessa parte sem aprovação.
Este ficheiro é partilhado: só se altera com autorização, via PR `chore/*` para a `main`.

Vale para os quatro repositórios (backoffice, App Guimágua, App Cliente e simulador). Cada decisão indica o que altera; quando uma decisão posterior muda outra, a mais recente prevalece e a anterior fica anotada. O impacto de cada decisão nos requisitos da 1.ª entrega está no próprio texto da decisão e, de forma consolidada, em [`01-requisitos/`](01-requisitos/README.md).

## Tomadas

| Id | Data | Decisão |
|---|---|---|
| D-01 | 24/11/2026 | A web tem **apenas o backoffice de gestão** (role `admin`). O portal web do cliente, a landing page e o catálogo público foram abandonados; o material fica em `docs/_arquivo/trello/_fora-de-ambito/` só como referência. |
| D-02 | 24/11/2026 | O **modelo de dados oficial** é o da App Android, descrito em `docs/modelo-dados.md`. As specs do backoffice adaptam-se a ele. |
| D-03 | 24/11/2026 | **Cores:** primária `#0B4F6C`, primária escura `#083B51`, fundo `#F4F7F9`. Aplicadas em `src/styles/base.css` (antes: `#0F4C81` / `#0B3A63` / `#F8FAFC`). |
| D-04 | 24/11/2026 | As regras dos agentes vivem em `AGENTS.md` (partilhado por Gemini, Claude Code e outros). `CLAUDE.md` importa-o; `.agent/skills/guimagua-web/SKILL.md` só aponta para ele. |
| D-05 | 24/11/2026 | **Leituras no Firestore:** listas pequenas são carregadas uma vez e filtradas no cliente; listas que crescem usam paginação por cursor (RNF-WEB02). |
| D-06 | 24/11/2026 | **Fluxo Git:** `feat/<a\|b>-*` → `grupo-<a\|b>` → `main`. Os branches de grupo são sincronizados com a `main` depois de cada merge; as alterações partilhadas entram via `chore/*` direto para a `main`; a CI (lint + build) é obrigatória em todos os PR. |
| D-07 | 24/11/2026 | **Enums em minúsculas `snake_case`** no Firestore, coerentes com os roles já em uso. Valores em `docs/modelo-dados.md`. A app Android mapeia com `@PropertyName` ou um conversor. A UI mostra rótulos PT-PT a partir de um mapa de constantes. |
| D-08 | 24/11/2026 | **Contas de técnicos e comerciais** são criadas **manualmente pelo admin** no backoffice, no módulo `team` (aba "Equipa & Técnicos"). O fluxo técnico está descrito mais abaixo. As contas de clientes continuam a ser criadas pela App Cliente. |
| D-09 | 24/11/2026 | **Fotografias e PDFs ficam apenas no Firebase Storage.** O Google Drive com Service Account (RNF-GLB04, `DriveStorageRepository`) foi abandonado; comunicar à equipa Android. Requer o plano Blaze, ativo desde 24/11/2026 (D-14). |
| D-10 | 24/11/2026 | **Stock** (antiga P-04): comprometido = soma de `services.base_consumables` dos `appointments` com estado `scheduled`/`in_progress`, calculado no cliente; projetado = físico − comprometido; o serviço da agenda atualiza `consumables.projected_stock` ao criar ou cancelar um agendamento; a app abate o stock físico ao concluir a intervenção, numa transação/batch (RNF-TEC02). |
| D-11 | 24/11/2026 | **Limiares de alerta** (antiga P-05): documento único `settings/alert_thresholds` (coleção nova `settings`), editável pelo admin no módulo `dashboard`. Campos em `docs/modelo-dados.md`. |
| D-12 | 24/11/2026 | **Telemetria** (antiga P-06): enquanto não houver integração com sensores, um alerta é a última `pool_reading` de cada piscina fora dos limiares de `settings/alert_thresholds`. Com a D-22, o dashboard tem também os alertas do sensor (`pool_telemetry`), num cartão à parte. |
| D-13 | 24/11/2026 | **Regras de segurança** (antiga P-07): as regras do Firestore e do Storage são publicadas **só pelo product owner, na consola do Firebase**; nenhum agente nem elemento da equipa as publica (nem com `firebase deploy`). Cada PR que precise de regras novas descreve-as na descrição, e o product owner publica-as. *Atualização de 14/12/2026:* não há `firestore.rules` nem `storage.rules` nos repositórios; a cópia de referência das regras em vigor está em [`03-dados/regras/`](03-dados/regras/) (em `.txt`, para não ser publicada por engano) e explicada em [`03-dados/regras-firestore.md`](03-dados/regras-firestore.md) e [`03-dados/regras-storage.md`](03-dados/regras-storage.md). Quem altera as regras na consola atualiza também essa cópia, num PR `chore/*`. |
| D-14 | 24/11/2026 | **Plano Blaze** (antiga P-08): ativado em período de teste, sem custos. Mantém-se a regra de ficar dentro das quotas gratuitas e de não usar Cloud Functions. **Antes do fim do período de teste**, confirmar na consola da Google Cloud a data de fim e o que acontece à conta de faturação, para o Storage não deixar de funcionar a meio do projeto. |
| D-15 | 24/11/2026 | **Aprovação dos PR do product owner:** os PR abertos pelo product owner (conta GitHub `ldcc9298-arch`) não precisam de revisão nem de aprovação de outra pessoa; basta a CI verde e não haver conflitos. Vale para PR de módulo, de promoção (`grupo-<a\|b>` → `main`) e `chore/*`. Para os PR dos restantes elementos, mantém-se a regra de pelo menos uma aprovação de alguém que não seja o autor. |
| D-16 | 26/11/2026 | **Primeiro acesso e reposição da palavra-passe da equipa** (altera a D-08). A conta é criada com uma palavra-passe temporária, mostrada **uma única vez** ao admin, que a passa ao colaborador. O documento `users/{uid}` fica com `must_change_password: true` e a App obriga a escolher uma palavra-passe nova no início de sessão seguinte, pondo depois o campo a `false`. **Reposição:** o backoffice envia o link do Firebase para o email da conta (um endereço a que a Guimágua tem acesso, por exemplo um alias com `+` do email do admin), o admin define uma palavra-passe genérica e o campo volta a `true`. Não há SMS nem servidor, por isso não há custos. A viatura deixa de estar no técnico: passa a ser atribuída no agendamento. **O backoffice tem uma única conta `admin`**, que não é criada nem editada no módulo `team`: o `team` só gere técnicos e comerciais, que precisam de conta para aceder à App Guimágua. Os administradores não têm especialidades. **Acesso com nome de utilizador:** cada conta tem um `username`, gerado pelo backoffice a partir do nome (`primeiro.ultimo`; se já existir, `primeiro.inicialDoSegundoNome.ultimo`; se ainda existir, acrescenta-se um número). O email da conta no Firebase Auth é derivado dele: `<local>+<username>@<domínio>`, com a base definida em `VITE_STAFF_EMAIL_BASE` (por exemplo, um Gmail a que a Guimágua tem acesso). O técnico entra na App só com o `username`, e a App monta o email com a mesma base. O domínio tem de ser de uma caixa real, para os links de reposição chegarem. O `username` e o email não mudam depois de criados. |
| D-17 | 04/12/2026 | **Notificações:** a App Guimágua (técnicos e comerciais) usa só **notificações locais**, criadas pela própria app, por exemplo quando a sincronização traz um agendamento novo ou alterado. As notificações para avisar com antecedência das visitas agendadas existem só na **App Cliente**. Enviar push exige um servidor com credenciais, e não há Cloud Functions (D-14). Por isso, a proposta é que a App Cliente agende lembretes locais a partir das visitas que lê, com o mesmo efeito para o cliente. Esta proposta é confirmada no plano do primeiro módulo da App Cliente que tratar de notificações. Altera o RF-GLB01. |
| D-18 | 04/12/2026 | **RBAC nas apps:** como no backoffice (D-08, ponto 5), o perfil de cada conta vem do campo `users/{uid}.role` e não de Custom Claims, que exigem o Admin SDK. A App Guimágua aceita só `technician` e `commercial` com `is_active: true` e encaminha cada perfil para as suas abas. Altera o RNF-GLB01. |
| D-19 | 04/12/2026 | **Sem compra nem venda de artigos nas apps:** nenhuma das apps permite comprar ou vender artigos. O card #88 (Checkout/Compra Rápida, `docs/_arquivo/trello/05-app-cliente/checkout-compra-rapida/`) fica fora de âmbito. |
| D-20 | 09/12/2026 | **Anomalias e orçamentos técnicos** (RF-TEC04): uma avaria reportada abre um ticket `breakdown`, que é sempre tratado pelo **técnico**, nunca pelo comercial ou orçamentista. Há sempre uma visita técnica de diagnóstico; no local, o técnico confirma a avaria e monta o orçamento com os preços tabelados. O que não tiver preço segue para o backoffice, que pede valores ao fornecedor e apresenta o orçamento e a previsão de entrega ao cliente. Se o cliente aceitar, a reparação é marcada depois do pagamento antecipado (registado no backoffice, D-19). Todos os preços são **com IVA incluído**. Fluxo completo mais abaixo. |
| D-21 | 09/12/2026 | **Simulação da piscina na vistoria comercial** (RF-COM01–03): o comercial tira **uma foto do local** e, ainda na visita, a App Guimágua gera com IA uma imagem da piscina pretendida nesse espaço real, para mostrar ao cliente. A geração usa o **Firebase AI Logic** (Gemini Developer API, modelo `gemini-3.1-flash-image`), chamado pela app através do Firebase, sem chaves de API no código e sem Cloud Functions. **É a única exceção à regra das quotas gratuitas (D-14):** cada imagem gerada é cobrada ao projeto (plano Blaze). Limites: até **5 simulações por vistoria** (só contam as geradas) e orçamento de **50 €** definido pelo product owner na consola. Detalhes mais abaixo. |
| D-22 | 10/12/2026 | **Telemetria simulada** (RF-WEB05, RF-CLI01): enquanto não houver sensores nas piscinas, os valores em tempo real do dashboard do backoffice e da App Cliente vêm de um **simulador**: um container Docker sempre a correr, num repositório próprio (`guimagua-simulador`), que escreve valores aleatórios mas realistas na coleção nova `pool_telemetry` (um documento por piscina, substituído a cada envio; **5 minutos** por omissão). Os dados simulados têm, de vez em quando, picos, episódios fora dos limiares e avarias do sensor, para o sistema detetar anomalias. Nunca entram em `pool_readings`, que continua a guardar só as leituras dos técnicos; quando o técnico regista leituras manuais, o sistema compara-as com a telemetria para detetar possíveis avarias dos sensores. Quando houver sensores, passam a escrever no mesmo sítio e as apps não mudam. Detalhes mais abaixo. |
| D-23 | 14/12/2026 | **Preços no relatório da intervenção** (RF-CLI03): o relatório de uma visita **concluída** mostra ao cliente os preços discriminados, com IVA incluído, e o total. A regra da D-20 "o cliente não vê preços" aplica-se só ao **orçamento técnico em preparação** (`quote_status` antes de `sent_to_client`). Para o relatório não depender de leituras extra nem de preços que entretanto mudaram, guardam-se os valores **do momento**: a agenda do backoffice grava em `appointments` o `service_name`, o `service_price` e o `tech_name` ao marcar ou reagendar; a App Guimágua grava em cada linha de `consumables_used` o `name`, a `unit` e o `unit_price` ao concluir. Numa reparação com orçamento aceite (`quote_status` `accepted`, `paid` ou `repair_scheduled`), as linhas do relatório são as do orçamento (`tickets.quote_items`). Nas visitas antigas, sem estes campos, o preço aparece como "não registado" e não há total. Detalhe na secção D-23 abaixo. |
| D-24 | 14/12/2026 | **Relatório em PDF gerado no dispositivo** (altera o RF-WEB08, o RF-CLI03 e a linha "Relatório PDF" da D-09): nenhum componente gera nem guarda PDF no Storage. O **backoffice** abre o relatório da intervenção (e o orçamento técnico) numa janela própria e usa a impressão do browser (`window.print`), onde o admin pode escolher "Guardar como PDF". A **App Cliente** gera o PDF no telemóvel (`PdfDocument` do Android), com "Guardar PDF" e "Partilhar". O campo `appointments.report_pdf_path` mantém-se no modelo (não se removem campos), é gravado `null` pela agenda e ninguém o preenche; as indicações "PDF disponível" do backoffice ficam sempre em "Sem PDF registado" (limitação conhecida, P-03). Assim não há custos de Storage nem Cloud Functions, e o PDF tem sempre os dados atuais. |
| D-25 | 14/12/2026 | **Fichas de cliente duplicadas** (RF-WEB01, D-08): a App Cliente liga uma conta a uma ficha **só pelo email confirmado** (`email_verified`), nunca pelo telefone nem pelo NIF. Se o cliente usar na App um email diferente do da ficha criada no backoffice, a App cria uma ficha nova. Para o admin dar conta disso, o backoffice: (1) ao criar uma ficha, procura fichas com o mesmo telefone (com e sem `+351`) ou NIF e mostra um aviso, com "Criar mesmo assim"; (2) na ficha, mostra as possíveis duplicadas, com "Abrir ficha" e "Usar esta ficha para a conta da App". Esta ação, numa só escrita atómica (`writeBatch`), passa o `user_id` e o `email` da ficha duplicada para a ficha certa (que não pode ter conta) e deixa a duplicada com `user_id: null` e `is_active: false`. Nada é apagado; as piscinas, visitas e pedidos da duplicada não mudam de ficha (o admin trata-os à mão, se existirem). |
| D-26 | 14/12/2026 | **Alojamento e operação:** o backoffice está publicado no **Firebase Hosting** do projeto (`https://guimagua-app.web.app`, também `guimagua-app.firebaseapp.com`), sempre disponível e dentro da quota gratuita; publica-se só a partir da `main` atualizada, com `firebase deploy --only hosting` (nunca regras). O **simulador** de telemetria (D-22) corre em Docker num **miniPC do product owner, ligado 24/7**, com `restart: unless-stopped`; substitui a VM `e2-micro` prevista na D-22. As apps Android são distribuídas em APK de debug para os testes; não há publicação na Play Store nesta fase. |
| D-27 | 14/12/2026 | **Documentação da 2.ª entrega:** a documentação passa a estar organizada por sistema (requisitos, arquitetura, dados, cada app, simulador, operação, testes e manuais), em `docs/` no backoffice, e descreve o sistema **tal como está implementado**. O material do Trello e da 1.ª entrega fica em [`_arquivo/`](_arquivo/README.md) como registo histórico, sem ser apagado. `modelo-dados.md`, `decisoes.md` e `modulos.md` mantêm o caminho, porque os `AGENTS.md` e as skills dos quatro repositórios apontam para eles. |

### D-20: anomalias e orçamentos técnicos

Fluxo de uma avaria, do reporte à reparação. O progresso fica no campo `tickets.quote_status`; os estados base do ticket (`pending`, `in_analysis`, `responded`) não mudam. Campos em `docs/modelo-dados.md`.

| Passo | Quem | O que acontece | `quote_status` |
|---|---|---|---|
| 1. Reporte | Técnico (App Guimágua, durante uma visita) ou cliente (App Cliente) | Se a piscina já tiver um ticket de avaria à espera de diagnóstico, a avaria **junta-se a esse ticket** (ver "Agrupamento"); senão, cria-se um ticket com `category: 'breakdown'`, `status: 'pending'` e `quote_status: 'awaiting_diagnosis'`. Cada avaria fica em `anomalies`, com as suas fotografias. O ticket criado na App Guimágua leva `source_appointment_id` e `reported_by`; a visita fica com `appointments.anomaly_reported: true` | `awaiting_diagnosis` (gravado sempre ao criar; sem valor nos tickets antigos = o mesmo) |
| 2. Visita de diagnóstico | Backoffice | Marca sempre uma visita técnica ligada ao ticket (`appointments.ticket_id`; `tickets.appointment_id` guarda a visita mais recente marcada a partir do pedido) | `awaiting_diagnosis` |
| 3a. Avaria não confirmada | Técnico (App Guimágua) | Regista as notas do diagnóstico e o ticket fica **logo encerrado**: `status: 'responded'`, `response_message` com as notas, `responded_at`. Não volta ao backoffice | `not_confirmed` |
| 3b. Avaria confirmada, tudo com preço | Técnico (App Guimágua) | Orçamento técnico completo no local (`quote_items`: peças e serviços com preço tabelado e mão de obra escrita pelo técnico). O técnico mostra o valor ao cliente, mas não regista a aceitação nem recebe pagamentos | `ready` |
| 3c. Avaria confirmada, algum artigo sem preço | Técnico (App Guimágua) | Confirma a avaria e regista os artigos sem preço (`kind: 'unpriced'`). O pedido segue para o backoffice | `awaiting_supplier_prices` |
| 4. Preços do fornecedor | Backoffice | Pede valores ao fornecedor, completa os preços e a previsão de entrega | `ready` |
| 5. Apresentação | Backoffice | Envia o orçamento formal e a previsão de entrega ao cliente (canal único para o cliente) | `sent_to_client` |
| 6. Decisão do cliente | Backoffice (ou App Cliente, quando existir) | Aceite ou recusado | `accepted` / `rejected` |
| 7. Pagamento antecipado | Backoffice | Regista o pagamento, recebido fora das apps (D-19) | `paid` |
| 8. Reparação | Backoffice | Marca a visita de reparação ou substituição, ligada ao mesmo ticket | `repair_scheduled` |

Regras:
- **Só o técnico** (`role: technician`) cria tickets `breakdown` na App Guimágua, lê os seus e escreve o diagnóstico e o orçamento técnico. O comercial e o cliente não veem preços nem orçamentos técnicos (regras do Firestore, D-13).
- **Preços com IVA incluído:** `consumables.unit_price` (peças), `services.base_price` (serviços tabelados) e o valor da mão de obra escrito pelo técnico. Nunca se mostram nem guardam valores sem IVA.
- Os pedidos `quote` continuam a ser pedidos de orçamento comercial (fora deste fluxo).

Orçamento técnico (aditamento de 09/12/2026, decisão do product owner):
- As linhas de `quote_items` têm quatro tipos (`kind`):
  - `part`: peça do inventário, com `consumable_id` e o `unit_price` da tabela;
  - `service`: serviço tabelado do catálogo (qualquer serviço ativo, ex.: limpeza ou manutenção preventiva), com `service_id` e o `base_price`;
  - `labour`: mão de obra escrita pelo técnico, com a descrição detalhada do trabalho em `description`, `quantity: 1` e o valor total em `unit_price`;
  - `unpriced`: artigo sem preço, que o backoffice pede ao fornecedor. Também entram assim as peças e os serviços do catálogo sem preço tabelado (mantêm o `consumable_id` ou o `service_id`).
- Na visita de diagnóstico, a App Guimágua só deixa concluir a intervenção depois de o diagnóstico estar registado.

Agrupamento (aditamento de 09/12/2026):
- Cada piscina tem **no máximo um ticket de avaria aberto à espera de diagnóstico**: `category: 'breakdown'`, `quote_status: 'awaiting_diagnosis'` e `status` diferente de `responded`.
- Qualquer avaria nova dessa piscina, seja do técnico (várias na mesma visita) ou do cliente (vários pedidos antes da visita), é **acrescentada a esse ticket**: entra em `anomalies` e as fotografias em `photo_paths`; `description` passa a ser o resumo de todas as avarias (uma linha por avaria) e `priority` a mais alta. Assim, o backoffice recebe tudo num só ticket.
- Depois da visita de diagnóstico, o ticket sai de `awaiting_diagnosis`; uma avaria posterior abre um ticket novo.
- A **App Cliente** segue a mesma regra ao criar pedidos `breakdown`.
- Sem rede, a app pode não ver um ticket aberto entretanto e criar um segundo para a mesma piscina. É um caso raro e aceite: o backoffice vê os dois.
- Os técnicos leem os tickets `breakdown` de qualquer piscina (as regras não conseguem limitar às piscinas da agenda de cada um): estes tickets são trabalho dos técnicos.

Fotografias das avarias:
- Ficam no Storage em `tickets/{ticketId}/anomaly_<epoch>.jpg`, comprimidas até 1,5 MB (até 3 por avaria). O ticket guarda os caminhos em `photo_paths` e cada avaria em `anomalies[].photo_paths`.
- O técnico vê-as na App Guimágua; o backoffice mostra miniaturas no detalhe do ticket e abre cada fotografia num separador novo (onde também se pode descarregar).

### D-21: simulação da piscina na vistoria comercial

Fluxo na App Guimágua (comercial):
1. Inicia a vistoria (`status: 'in_progress'`, `checkin_timestamp`), escolhe o tipo de projeto e preenche a checklist estrutural do serviço.
2. Tira a **foto do local**: uma só, substituível, em `appointments/{id}/survey/site.jpg`, comprimida até 1,5 MB (RNF-COM01). O caminho vai para `photo_paths`.
3. Regista a piscina pretendida (forma, medidas aproximadas e o que o cliente pretende) em `appointments.survey`.
4. Toca em "Gerar simulação": a app envia a foto e um pedido montado com esses dados ao modelo de imagem. Precisa de rede.
5. Compara "Antes/Simulação", mostra em ecrã inteiro e guarda a que o cliente preferir em `appointments/{id}/survey/simulation.jpg` (também em `photo_paths`). Guardar uma simulação substitui a anterior.
6. Conclui a vistoria (`status: 'completed'`, `checkout_timestamp` e os dados de `survey`, numa só escrita). Para concluir é preciso o tipo de projeto e a foto do local; a simulação é opcional.

Regras:
- **Custos:** cerca de 0,07 $ por imagem de 1K (estimativa de dezembro de 2026, confirmar em ai.google.dev/pricing). O limite de 5 por vistoria conta em `survey.simulations_generated`; os pedidos falhados não contam. A subscrição pessoal do Gemini não cobre a API.
- **Dados do cliente:** com a API paga, a Google não usa as fotografias para treinar modelos.
- **Configuração na consola (product owner):** Firebase AI Logic ativo com a Gemini Developer API, orçamento e alertas na faturação da Google Cloud, e limite de pedidos por utilizador nas definições do AI Logic.
- **Risco aceite, por agora:** sem **App Check**, quem extraia a configuração Firebase do APK poderia gastar o orçamento. O orçamento e o limite por utilizador mitigam o risco; o App Check entra num passo seguinte (dependência nova e alteração ao `GuimaguaApp`).
- **Regras (D-13):** o comercial atualiza os seus agendamentos (estado, timestamps, `checklist_results`, `survey`, `photo_paths`, `updated_at`) e escreve no Storage só `appointments/{id}/survey/site.jpg` e `simulation.jpg` (JPEG até 1,5 MB) das visitas que lhe estão atribuídas.
- O backoffice mostra a vistoria (tipo de projeto, piscina pretendida, foto do local e simulação) num módulo do Grupo A.
- Mudar de modelo é mudar só o nome na app (`FirebaseSimulationGenerator`).

### D-22: telemetria simulada

Porquê assim:
- **Firestore e não Realtime Database:** o backoffice e as duas apps já usam o Firestore com subscrições em tempo real e as mesmas regras; o Realtime Database obrigava a um SDK novo nos três projetos e a regras à parte. Os diagramas da App Cliente já preveem a telemetria lida do Firestore (`observePoolTelemetry`).
- **Um documento por piscina, substituído:** o dashboard e a App Cliente só precisam do valor atual. Para haver algum registo, o mesmo documento guarda também as **últimas 10 leituras** (`recent`), sem escritas nem leituras a mais (decisão do product owner). Um histórico maior, para gráficos, fica para quando houver sensores reais (seria uma decisão nova; por exemplo, uma média por hora).
- **Quotas (D-14):** com um envio a cada 5 minutos são 288 escritas por piscina por dia; a quota gratuita (20 000 escritas por dia) chega para cerca de 50 piscinas e ainda sobra para as apps. Cada subscrição aberta conta uma leitura por envio. O intervalo é configurável: nas demonstrações pode descer para 30–60 segundos, com poucas piscinas.

O simulador (repositório `guimagua-simulador`):
- Node 22 com o `firebase-admin`, `Dockerfile` e `docker-compose.yml` com `restart: unless-stopped`.
- Lê as piscinas ativas (`pools.is_active`) de tempos a tempos, por isso uma piscina nova passa a ter telemetria sem configurar nada.
- Mantém em memória as últimas 10 leituras de cada piscina e escreve-as em `recent`, na mesma escrita do valor atual; ao arrancar, lê uma vez o documento de cada piscina para não perder a lista. Quando houver sensores reais, quem escrever os dados mantém esta lista da mesma forma.
- Valores realistas: variam devagar à volta do ideal, dentro dos intervalos válidos do dicionário de dados; a temperatura segue o ciclo do dia.
- **Anomalias simuladas** (decisão do product owner), para o sistema as detetar:
  - **episódios na água:** a água sai dos limiares de `settings/alert_thresholds` durante 1–6 horas (ex.: o cloro a descer);
  - **picos:** 1 ou 2 envios com um valor extremo, alto ou baixo;
  - **avarias do sensor:** durante 12–72 horas o sensor envia um valor errado (desvio fixo, valor parado ou desvio a crescer), com a água bem.
- Os eventos ficam nos registos do container, para se saber o que foi simulado. Para demonstrações, um ficheiro local de cenários provoca um evento numa piscina concreta.
- **Credenciais:** uma conta de serviço própria, só com acesso ao Firestore (função "Cloud Datastore User"). A chave JSON fica num ficheiro montado no container (`GOOGLE_APPLICATION_CREDENTIALS`) e **nunca vai para o Git**. O SDK de administração não passa pelas regras do Firestore.
- **Onde corre:** num miniPC do product owner, ligado 24/7, com Docker (D-26). Alternativa sem custos, se o miniPC deixar de estar disponível: uma VM `e2-micro` do nível gratuito do Google Cloud, no mesmo projeto. O Cloud Run não serve, porque um processo sempre ligado obriga a pagar uma instância mínima.

Comparação com a leitura manual (decisão do product owner):
- Quando o técnico regista as leituras manuais na intervenção, o sistema compara-as com a telemetria atual da piscina. Uma diferença maior do que a tolerância indica uma **possível avaria do sensor**, que fica registada e aparece no backoffice.
- **Tolerâncias** (diferença máxima entre a leitura manual e o sensor): ficam em `settings/alert_thresholds` e o admin edita-as no modal de limiares do dashboard. Valores iniciais: pH 0,3; cloro 0,5 ppm; temperatura 2,0 °C; salinidade 0,5 g/L. Cada uma tem de ser maior do que 0 e no máximo pH 1,0; cloro 1,0; temperatura 5,0; salinidade 2,0. Se faltar, a app usa o valor inicial.
- **Na App Guimágua:** ao lado de cada campo das leituras aparece o valor do sensor e há quanto tempo foi enviado. Se a diferença passar a tolerância, aparece um aviso para o técnico confirmar a leitura; o aviso **não impede** o fecho. A telemetria só conta se tiver no máximo **30 minutos**; mais antiga ou inexistente, a app mostra "Sensor sem dados recentes" e não compara.
- **No fecho:** a `pool_reading` grava `source: 'manual'`, `tech_id` e `telemetry_check` (resultado da comparação e valores do sensor nesse momento), no mesmo `WriteBatch` (o fecho continua a funcionar offline, porque o sensor já foi lido antes).
- **No backoffice:** um cartão no dashboard com as possíveis avarias de sensores (leitura manual e sensor lado a lado), a partir das leituras que o dashboard já carrega; na ficha do cliente, cada piscina mostra as últimas 10 leituras do sensor.
- **Dois tipos de alerta no dashboard** (atualiza a D-12): o das **leituras manuais** (última `pool_reading` de cada piscina fora dos limiares, como na D-12) e o do **sensor** (valor atual de `pool_telemetry` fora dos limiares), cada um no seu cartão e com a sua etiqueta. O cartão "Sensores em tempo real" atualiza sozinho a cada envio (`onSnapshot` na coleção; cada envio conta uma leitura por dashboard aberto) e mostra "Sem dados há X min" quando a piscina não envia há mais de 30 minutos (simulador ou sensor parado).
- **Origem identificada:** em todos os ecrãs do backoffice, cada leitura tem a etiqueta "Manual · técnico" ou "Sensor" (decisão do product owner). As `pool_readings` antigas, sem `source`, contam como manuais.

Regras (D-13), publicadas pelo product owner:
- `pool_telemetry`: o admin e o técnico leem tudo (o técnico precisa do valor do sensor para a comparação); o cliente lê só os documentos das suas piscinas (`client_id`); ninguém escreve a partir das apps nem do backoffice.
- `pool_readings`: as regras de escrita do técnico passam a aceitar os campos `source`, `tech_id` (igual ao `uid` de quem escreve) e `telemetry_check`.
- `settings/alert_thresholds`: o admin passa a escrever também os campos `sensor_tolerance_*`.

### D-23: preços no relatório da intervenção

Origem de cada linha de preço no relatório da App Cliente (e no PDF):

| Situação da visita | Linhas mostradas | De onde vem o preço |
|---|---|---|
| Visita ligada a um pedido de avaria com orçamento aceite (`quote_status` `accepted`, `paid` ou `repair_scheduled`), que **não** é a visita de diagnóstico | Uma linha por `tickets.quote_items` | `unit_price` de cada linha do orçamento (com IVA) |
| Restantes visitas concluídas | O serviço da visita e cada produto gasto | `appointments.service_price` e `consumables_used[].unit_price` × `quantity_used` |
| Visitas antigas, sem `service_price` ou sem `unit_price` | As mesmas linhas, com "não registado" | Sem total, para não mostrar um valor errado |

- As vistorias comerciais (`commercial_survey`) não aparecem no histórico do cliente.
- O preço gravado é o do momento: mudar depois o preço no catálogo ou no inventário não altera relatórios antigos.
- Cada produto gasto aparece com o nome, a unidade e o preço gravados no fecho; desativar depois o artigo no inventário não muda o relatório.

### D-08: fluxo de criação de contas no módulo `team` (com as alterações da D-16)

1. O admin preenche um formulário com nome, telefone, role (`technician` ou `commercial`) e especialidades; o `username` e o email são gerados (D-16). A viatura não está no técnico e a conta `admin` não é gerida no `team` (D-16).
2. A conta é criada numa **instância secundária** do Firebase, para não terminar a sessão do admin:
   - em `src/config/firebase.js`: `initializeApp(firebaseConfig, 'secondary')` + `initializeAuth(secondaryApp, { persistence: inMemoryPersistence })`, exportado como `secondaryAuth`;
   - esta alteração ao ficheiro partilhado fica **autorizada por esta decisão**, no PR do módulo `team`, com revisão de um elemento de cada grupo.
3. Em `userService.js`, uma função `createStaffAccount()`:
   - `createUserWithEmailAndPassword(secondaryAuth, email, <palavra-passe temporária>)`, com a palavra-passe gerada com `crypto.getRandomValues`, mostrada uma única vez ao admin e nunca guardada (D-16);
   - `signOut(secondaryAuth)`;
   - `setDoc(doc(db, 'users', uid), { name, username, email, role, phone, specialties, is_active: true, must_change_password: true, created_at: serverTimestamp(), updated_at: serverTimestamp() })`.
   - Entregar a palavra-passe temporária ao colaborador equivale a "disparar as credenciais" do RF-WEB02.
   - Reposição (D-16): `sendPasswordResetEmail(auth, email)` para o email da conta, mais `must_change_password: true`.
4. **Erros:**
   - se a conta Auth for criada mas o documento falhar, mostrar o erro e permitir repetir só a gravação do documento (guardar o `uid` no estado);
   - sem o Admin SDK não é possível apagar contas Auth a partir do browser: retirar o acesso = `is_active: false`, que o `AuthProvider` já trata.
5. O role fica em `users/{uid}.role`, não em Custom Claims, que exigem o Admin SDK. Isto diverge do RNF-GLB01, e o `firestore.rules` usa o documento `users/{uid}`.
6. Continua a valer a regra de que o admin autenticado não pode alterar o próprio role nem desativar a própria conta.

### D-09: organização do Firebase Storage

| Ficheiro | Caminho no Storage | Quem escreve |
|---|---|---|
| Fotos de pedidos e de avarias | `tickets/{ticketId}/{nomeFicheiro}` (ex.: `anomaly_<epoch>.jpg`) | App Cliente e App Guimágua (técnico, D-20) |
| Fotos da intervenção e assinatura | `appointments/{appointmentId}/photos/{before,after,extra_<epoch>}.jpg` e `…/photos/signature.png` | App Guimágua (técnico) |
| Fotos de vistoria comercial | `appointments/{appointmentId}/survey/site.jpg` e `…/survey/simulation.jpg` | App Guimágua (comercial, D-21) |
| ~~Relatório PDF~~ | ~~`appointments/{appointmentId}/report.pdf`~~ | Abandonado pela D-24: o PDF é gerado no dispositivo e não vai para o Storage |

- O Firestore guarda os **caminhos** (`photo_paths`, `report_pdf_path`), não URLs. O backoffice obtém o URL com `getDownloadURL` no serviço do módulo.
- As fotos são comprimidas no dispositivo antes do upload (máx. 1,5 MB, RNF-COM01).
- O `getStorage` é acrescentado a `src/config/firebase.js` no primeiro módulo que precisar dele (`tickets` ou `reports`), com a mesma regra de revisão da D-08. *Feito:* o backoffice só **lê** do Storage (`getDownloadURL` em `reportsService.js` e `ticketPhotosService.js`); nunca escreve.
- Limites e regras de cada caminho: [`03-dados/storage.md`](03-dados/storage.md).

## Pendentes e riscos conhecidos

| Id | Desde | Assunto | Proposta |
|---|---|---|---|
| P-01 | 14/12/2026 | 🔄 **Corrigida na cópia das regras a 14/12/2026, por publicar.** As regras de `appointments` deixavam **qualquer** técnico ou comercial ler e alterar todas as visitas, não só as suas. | Feito em [`03-dados/regras/firestore.rules.txt`](03-dados/regras/firestore.rules.txt): técnicos e comerciais continuam a ler todas as visitas, mas só alteram as que lhes estão atribuídas (`tech_id`), que não estejam canceladas, só nos campos que a App Guimágua grava e só para os estados `in_progress` e `completed`. Testado no emulador ([`03-dados/regras/teste-emulador/`](03-dados/regras/teste-emulador/), 28 casos). Falta o product owner publicar. |
| P-02 | 09/12/2026 | 🔄 **Código feito a 14/12/2026 (AG #26), falta a consola.** Sem **App Check**, quem extraia a configuração do APK pode chamar o Firebase AI Logic e gastar o orçamento da D-21. | A App Guimágua instala o App Check no arranque: fornecedor de depuração nas builds de debug (as que se instalam, D-26) e Play Integrity nas de release. Na consola, o product owner regista a app, regista o token de depuração de cada telemóvel e, depois de ver os pedidos verificados nas métricas, ativa a obrigatoriedade no AI Logic ([`08-operacao/`](08-operacao/README.md#app-check-p-02)). Limitação: com APK de depuração, quem tiver um token registado passa; protege contra quem só extrai a configuração. |
| P-03 | 14/12/2026 | ✅ **Resolvida a 14/12/2026** (BO #143 e #144). Com a D-24, o backoffice mostrava sempre "Sem PDF registado" nos relatórios, o contador "PDF disponíveis" a 0 e o CSV com a coluna "PDF" sempre a "Não". | Feito: saem o contador, a linha da lista, a coluna do CSV e a indicação na atividade da piscina; a contagem deixa de fazer a consulta `report_pdf_path != null`. O campo continua a ser criado a `null`. |
| P-04 | 24/11/2026 | Fim do período de teste do plano Blaze (D-14). A 14/12/2026 faltavam 70 dias (fim por volta de **22/02/2027**); a apresentação do projeto é em fevereiro de 2027. | Se a apresentação for depois do fim do período de teste, passar a conta de faturação a paga antes dessa data, ou o Storage e o AI Logic deixam de funcionar. Os alertas de orçamento da D-21 continuam a limitar o gasto. |
| P-05 | 14/12/2026 | 🔄 **Corrigida na cópia das regras a 14/12/2026, por publicar.** As regras de `tickets` deixavam o comercial ler e alterar todos os pedidos, incluindo o orçamento técnico, que a D-20 reserva ao técnico e ao backoffice. A App Guimágua do comercial não usa pedidos. | Feito: saiu a linha `allow read, update: if isCommercial()` de `tickets`; testado no emulador com a P-01. Falta o product owner publicar. |
| P-06 | 14/12/2026 | As regras do Storage em vigor não estão registadas; a cópia em `03-dados/regras/storage.rules.txt` foi montada a partir das decisões e dos PR. (As do **Firestore** foram comparadas a 14/12/2026: a consola tinha exatamente a cópia anterior à P-01 e à P-05.) | O product owner compara a do Storage com a consola e, se diferirem, guarda a publicada num PR `chore/*`. |
| P-07 | 14/12/2026 | ✅ **Resolvida a 14/12/2026** (BO #122, promovido no #123 e publicado). Nos **Relatórios** do backoffice só a lista estava ligada: o detalhe da intervenção (com impressão e vistoria comercial), a rota do dia e os movimentos de stock existiam no código (PR #55 e #84), mas a página e o serviço do PR #59 substituíram os do #55 e o `reportsService.js` deixou de ter as funções de que esses ecrãs dependiam. | Feito: a `ReportsPage.jsx` tem os separadores Intervenções (a lista do #59, com "Ver detalhe"), Rotas da equipa e Movimentos de stock; o serviço voltou a ter seis das sete funções (a `listInterventionsPage` não, porque a segunda lista de intervenções foi apagada). Falta só o índice #16 de `stock_movements` na consola ([`03-dados/indices.md`](03-dados/indices.md)) e o teste final. |
| P-08 | 14/12/2026 | ✅ **Resolvida a 14/12/2026** (BO #130, promovido no #131 e publicado). Nos **Relatórios** do backoffice, o detalhe e a impressão mostravam em "Notas do técnico" o campo `appointments.notes` (as notas do agendamento) em vez de `tech_notes`, que é onde a App Guimágua grava as notas do técnico. A App Cliente lê bem `tech_notes`. | Feito: o `InterventionDetail.jsx` e o `printReport.js` mostram "Notas do técnico" a partir de `tech_notes` e uma secção nova, "Notas do agendamento", a partir de `notes`, cada uma com "—" quando está vazia. O serviço não mudou (já passava o documento inteiro). Falta só o teste final. |

### Antiga P-08: plano Blaze (resolvida, ver D-14)
O Cloud Storage for Firebase deixou de estar disponível no plano Spark: num projeto Spark não há acesso a buckets e as chamadas à API devolvem erros 402/403. O uso gratuito mantém-se no Blaze (fonte: firebase.google.com/docs/storage/faqs-storage-changes-announced-sept-2024).

## Ações no GitHub

| Id | Estado | Ação |
|---|---|---|
| G-01 | ✅ Feito | Branches de grupo renomeados para `grupo-a` e `grupo-b`. Cada pessoa deve correr `git fetch --prune` e confirmar que o branch local segue `origin/grupo-a` ou `origin/grupo-b`. |
| G-02 | ✅ Feito | **Proteção dos branches com rulesets** (os quatro repositórios são públicos). Backoffice e apps: "Protect main" e "Protect group branches" (`grupo-a`, `grupo-b`); simulador: "Protect main". Cada um exige PR e o check `lint-build`, e proíbe apagar o branch e o push forçado. Não exigem aprovações (a aprovação de outra pessoa é regra da equipa; D-15). Antes estava registado como indisponível, por os repositórios serem privados. |
| G-03 | 🔁 Contínuo | `grupo-a` e `grupo-b` sincronizam-se com a `main` por PR (`main` → `grupo-<a\|b>`) depois de **cada** merge na `main` (D-06), feito pelo responsável do grupo. Antes de começar uma feature, confirmar com `git fetch origin` e `git log --oneline origin/grupo-<a\|b>..origin/main`: se a lista não estiver vazia, o grupo está atrasado. Nunca fazer push direto para os branches de grupo, nem de commits de sincronização feitos localmente. |
