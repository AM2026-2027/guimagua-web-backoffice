# Modelo de dados oficial (Cloud Firestore)

**Fonte de verdade** das coleções e dos campos, partilhada pelos quatro componentes: Backoffice Web, App Guimágua, App Cliente e simulador de telemetria. Descreve o que o código grava e lê hoje (14/12/2026). Decisão de origem: D-02 em [`decisoes.md`](decisoes.md).

Documentos ligados (pasta [`03-dados/`](03-dados/README.md)):
- [`validacoes.md`](03-dados/validacoes.md): regras de validação de cada campo, como estão no código das três aplicações;
- [`regras-firestore.md`](03-dados/regras-firestore.md) e [`regras-storage.md`](03-dados/regras-storage.md): quem pode ler e escrever o quê;
- [`indices.md`](03-dados/indices.md): índices compostos e consultas que os usam;
- [`storage.md`](03-dados/storage.md): ficheiros no Firebase Storage;
- [`quotas-custos.md`](03-dados/quotas-custos.md): leituras, escritas e custos.

Prevalece sobre:
- os nomes em português do modelo da 1.ª fase e do dicionário de dados (`clientes`, `piscinas`, `utilizadores`…), que estão em [`_arquivo/`](_arquivo/README.md);
- os nomes das specs dos cards do Trello (`agenda_events`, `services_catalog`, `inventory`, dados da piscina dentro de `clients`).

## Convenções

- **Nomes:** coleções e campos em inglês `snake_case`.
- **Ids de documento:** gerados pelo Firestore, com três exceções: `users/{uid}` (o `uid` do Firebase Auth), `pool_telemetry/{poolId}` (o id da piscina) e `settings/{nome}` (`alert_thresholds`, `counters`).
- **Enums:** valores em minúsculas `snake_case` (D-07); cada aplicação mostra o rótulo PT-PT a partir de um mapa de constantes (no backoffice, `src/features/<modulo>/utils/labels.js`; nas apps, `firestoreValue` nos `enum class` do `domain`).
- **Datas:** `Timestamp` do Firestore. `created_at` e `updated_at` usam sempre `serverTimestamp()`. As datas sem hora escolhidas no backoffice (`delivery_estimate`, `paid_at`) são gravadas às 12:00 UTC, para continuarem no mesmo dia quando mostradas em `Europe/Lisbon`.
- **Dinheiro:** euros, `number`, **com IVA incluído** (D-20), arredondado a 2 casas. Nunca se guardam valores sem IVA.
- **Ficheiros:** o Firestore guarda o **caminho** no Storage, nunca o URL (D-09).
- **Soft delete:** nada é apagado pelas aplicações. Os registos desativam-se com `is_active: false`.
- **Campos novos:** só se acrescentam (não se renomeiam nem removem campos). Cada campo novo é anunciado no PR que o introduz e registado aqui.

Abreviaturas na coluna "Quem escreve":

| Sigla | Componente |
|---|---|
| **BO** | Backoffice Web (conta `admin`) |
| **AG-T** / **AG-C** | App Guimágua, perfil técnico / comercial |
| **AC** | App Cliente |
| **SIM** | Simulador de telemetria (SDK de administração, fora das regras) |

## Visão geral

```mermaid
erDiagram
    users ||--o| clients : "user_id (conta da App Cliente)"
    clients ||--o{ pools : client_id
    pools ||--o| pool_telemetry : "mesmo id"
    pools ||--o{ appointments : pool_id
    pools ||--o{ tickets : pool_id
    pools ||--o{ pool_readings : pool_id
    clients ||--o{ appointments : client_id
    clients ||--o{ tickets : client_id
    services ||--o{ appointments : service_id
    users ||--o{ appointments : "tech_id (técnico ou comercial)"
    appointments ||--o{ pool_readings : appointment_id
    tickets ||--o{ appointments : "ticket_id (diagnóstico, reparação)"
    services }o--o{ consumables : base_consumables
    consumables ||--o{ stock_movements : consumable_id
    appointments ||--o{ stock_movements : appointment_id
```

| Coleção | Conteúdo | Tamanho esperado | Criada por |
|---|---|---|---|
| `users` | Contas: admin, técnicos, comerciais e clientes | Pequena | BO (equipa), AC (clientes) |
| `clients` | Fichas de cliente | Cresce | BO, AC |
| `pools` | Piscinas de cada cliente | Cresce | BO |
| `services` | Catálogo de tipos de serviço | Pequena | BO |
| `consumables` | Artigos de inventário (químicos, peças…) | Média | BO |
| `stock_movements` | Entradas e saídas de stock físico | Cresce | BO, AG-T |
| `appointments` | Visitas: manutenções, reparações, vistorias | Cresce | BO |
| `tickets` | Pedidos de assistência, orçamento e avarias | Cresce | BO, AC, AG-T |
| `pool_readings` | Leituras manuais dos técnicos | Cresce | AG-T |
| `pool_telemetry` | Valor atual do sensor de cada piscina | Um por piscina | SIM |
| `settings` | `alert_thresholds` e `counters` | Dois documentos | BO, AC (só o contador) |

---

## `users/{uid}`: contas do sistema

Um documento por conta do Firebase Auth, com o mesmo id. O perfil (RBAC) vem do campo `role`, não de Custom Claims (D-08, D-18).

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `email` | string | BO, AC | Igual ao email do Firebase Auth. Na equipa é derivado do `username` (D-16); no cliente é o da conta, e a regra exige que coincida com o do token |
| `name` | string | BO, AC | 3+ caracteres na equipa |
| `role` | enum | BO, AC | `admin`, `technician`, `commercial`, `client`. A App Cliente só cria `client`; o `team` só cria `technician` e `commercial`. Existe uma única conta `admin`, criada na consola (D-16). As regras aceitam ainda os valores antigos `tecnico` e `cliente` |
| `is_active` | boolean | BO, AC | `false` = sem acesso. O backoffice e as apps terminam a sessão de contas inativas |
| `phone` | string | BO, AC | Equipa: telemóvel PT (`+351` opcional, `9[1236]` + 7 dígitos). Cliente: o telefone indicado no registo |
| `username` | string | BO | Só equipa (D-16). `primeiro.ultimo` em minúsculas sem acentos; se existir, `primeiro.inicial.ultimo`; depois um número. Não muda depois de criado. A App Guimágua entra só com ele |
| `specialties` | string[] | BO | Só técnicos (pelo menos uma). Valores: `water_treatment`, `filtration`, `heat_pumps`, `automation`, `leak_detection`, `pool_robots`, `spas`, `covers` |
| `must_change_password` | boolean | BO, AG | `true` ao criar a conta ou repor a palavra-passe no backoffice; a App Guimágua obriga a mudar e grava `false` (com o `updated_at`) |
| `created_at`, `updated_at` | timestamp | BO, AC, AG | |
| `fcm_token` | string? | — | Previsto no modelo da 1.ª fase; **não usado** (sem push, D-17) |
| `vehicle_plate` | string? | — | Previsto; **não usado**. A D-16 passou a viatura para o agendamento, mas esse campo ainda não existe |

Leituras: o próprio utilizador lê o seu documento ao entrar (as três aplicações); o backoffice lê a equipa (`role in [technician, commercial]`) na agenda, no dashboard, no `team` e nos relatórios.

## `clients`: fichas de cliente

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `name` | string | BO, AC | 3–100 caracteres |
| `name_lower` | string | BO, AC | Nome em minúsculas e sem acentos, para a pesquisa por prefixo no backoffice |
| `email` | string | BO, AC | Guardado em minúsculas. Único entre fichas (o backoffice confirma antes de gravar). É por ele que a App Cliente liga a conta à ficha (D-25) |
| `phone` | string | BO, AC | Sem espaços; `+351` opcional + 9 dígitos (móvel `9[1236]…` ou fixo `2…`) |
| `address` | string | BO, AC | Morada de faturação, obrigatória |
| `postal_code` | string? | BO, AC | `0000-000` |
| `city` | string? | BO, AC | Localidade |
| `nif` | string? | BO, AC | Exatamente 9 dígitos |
| `notes` | string? | BO | Notas internas. A App Cliente grava `null` ao criar a ficha |
| `client_number` | number? | BO, AC | Número sequencial, do contador `settings/counters.last_client_number`, lido e incrementado **na mesma transação** em que a ficha é criada. Sem contador, a ficha fica sem número |
| `user_id` | string? | BO, AC | `uid` da conta da App Cliente; `null` numa ficha sem conta |
| `is_active` | boolean | BO, AC | Ficha desativada: o cliente não entra na App |
| `created_at`, `updated_at` | timestamp | BO, AC | |

**Ligação da conta da App Cliente à ficha (D-08, D-25).** Depois de o cliente confirmar o email:
1. se há uma ficha com `user_id` igual ao seu `uid`, a App usa-a;
2. senão, se há uma ficha com o mesmo email e `user_id: null` (criada no backoffice), a App preenche só o `user_id`;
3. senão, o cliente preenche a morada (código postal, localidade e NIF opcionais) e a App cria a ficha, com o próximo `client_number`;
4. se a ficha com esse email já tem outro `user_id`, a App não entra e pede para contactar a Guimágua.

O telefone e o NIF **não** servem para ligar contas. Para os casos em que o cliente usa outro email, o backoffice avisa de possíveis duplicados e permite passar a conta da App para a ficha certa: a ficha certa recebe `user_id` e `email`; a duplicada fica com `user_id: null` e `is_active: false` (D-25).

O cliente pode editar na App os dados de faturação da própria ficha: `name`, `name_lower`, `phone`, `address`, `postal_code`, `city`, `nif`.

## `pools`: piscinas

Um cliente pode ter várias piscinas (RF-WEB01). Só o backoffice as cria e edita.

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `client_id` | string | BO | Id da ficha em `clients` (não é o `uid`) |
| `name` | string? | BO | Rótulo opcional (ex.: "Piscina exterior"). Sem nome, as aplicações mostram "Piscina N" |
| `pool_type` | enum | BO | `skimmer`, `overflow` (transbordo), `infinity`, `natural` (natural/biológica), `other` |
| `local_address` | string | BO | Morada da instalação, 10+ caracteres |
| `dimensions` | string | BO | `CxLxA` em metros, todos > 0, normalizado sem espaços e com ponto decimal (ex.: `12x5x1.8`). Fichas antigas podem ter só `CxL` |
| `volume_m3` | number | BO | > 0 e não superior a comprimento × largura × altura |
| `treatment_type` | enum | BO | `chlorine` (cloro), `salt` (sal, eletrólise), `other` |
| `equipment` | string[] | BO | Descrições livres, sem repetidos (o formulário sugere equipamentos comuns) |
| `notes` | string? | BO | Notas técnicas |
| `is_active` | boolean | BO | Piscinas inativas não aparecem para agendar nem para pedidos, e o simulador deixa de lhes enviar telemetria |
| `created_at`, `updated_at` | timestamp | BO | |

## `services`: catálogo de tipos de serviço

Lista pequena: o backoffice e a App Guimágua carregam-na inteira uma vez e filtram no cliente.

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `name` | string | BO | Obrigatório |
| `description` | string | BO | |
| `type` | enum | BO | `maintenance` (manutenção), `repair` (reparação), `commercial_survey` (vistoria comercial). As vistorias são atribuídas a comerciais e seguem o fluxo da D-21 |
| `default_duration_min` | number | BO | Inteiro > 0. A agenda calcula o fim da visita com ele (máximo de 480 min por visita) |
| `base_price` | number | BO | ≥ 0, com IVA. É o preço do serviço no relatório (D-23) e nas linhas `service` do orçamento técnico (D-20) |
| `checklist_template` | string[] | BO | Passos da checklist, pela ordem; a App Guimágua mostra-os na intervenção |
| `base_consumables` | `{ consumable_id, quantity }[]` | BO | Produtos previstos por visita, `quantity` > 0. Servem para o stock comprometido (D-10) |
| `is_active` | boolean | BO | Serviços inativos não aparecem para agendar |
| `created_at`, `updated_at` | timestamp | BO | |

## `consumables`: artigos de inventário e stock

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `sku` | string | BO | Automático: prefixo da categoria + número de 4 dígitos (ex.: `QUI-0001`), do contador `settings/counters.last_sku_<categoria>`, na mesma transação da criação |
| `name` | string | BO | 3+ caracteres |
| `category` | enum | BO | `chemicals` (QUI), `filtration` (FIL), `equipment` (EQP), `parts` (PEC), `cleaning_accessories` (LIM), `other` (OUT) |
| `unit` | enum | BO | `un`, `kg`, `g`, `L`, `mL`, `cx`, `saco`, `balde` |
| `description` | string | BO | Obrigatória |
| `supplier` | string | BO | Obrigatório |
| `unit_price` | number | BO | ≥ 0, com IVA, 2 casas. Preço das peças no orçamento técnico e no relatório |
| `min_stock` | number | BO | Inteiro ≥ 0. Abaixo dele o artigo fica "Stock baixo" |
| `stock_quantity` | number | BO, AG-T | Stock **físico**, inteiro ≥ 0. Muda com ajustes no backoffice e no fecho de cada intervenção |
| `projected_stock` | number | BO, AG-T | Físico − comprometido (D-10). A agenda tira a quantidade prevista ao marcar e devolve-a ao cancelar; o fecho soma o previsto e tira o gasto |
| `is_active` | boolean | BO | Inativação segura (nunca apagar) |
| `created_at`, `updated_at` | timestamp | BO, AG-T | |

Estado mostrado (não é guardado): "Em stock", "Stock baixo" (projetado ≤ mínimo), "Sem stock" (projetado ≤ 0) e "Inativo".

## `stock_movements`: movimentos de stock

Registo de cada entrada e saída de stock físico, escrito **na mesma operação atómica** que altera o stock.

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `consumable_id` | string | BO, AG-T | |
| `consumable_sku`, `consumable_name`, `unit` | string? | BO, AG-T | Dados do artigo no momento, para o histórico não precisar de mais leituras |
| `type` | enum | BO, AG-T | `in` (entrada), `out` (saída) |
| `quantity` | number | BO, AG-T | Sempre positiva |
| `stock_before`, `stock_after` | number? | BO, AG-T | Stock físico antes e depois. Na App são os valores que a App conhecia (cache), por isso podem ser aproximados |
| `source` | enum | BO, AG-T | `initial_stock` (criação do artigo), `manual_adjustment` (ajuste no backoffice), `appointment` (fecho de uma intervenção) |
| `reason` | string? | BO | Motivo do ajuste manual; `null` nos da App |
| `appointment_id` | string? | AG-T | Intervenção que gastou o produto (`source: appointment`) |
| `created_by` | string | BO, AG-T | `uid` de quem fez o movimento |
| `created_at` | timestamp | BO, AG-T | |

## `appointments`: visitas

Manutenções, reparações, visitas de diagnóstico e vistorias comerciais. Criadas só pelo backoffice (agenda); executadas na App Guimágua. A agenda usa esta coleção (não `agenda_events`).

### Campos gravados pelo backoffice (agenda)

| Campo | Tipo | Regras e notas |
|---|---|---|
| `client_id` | string | Ficha do cliente (desnormalizado, para filtros sem leituras extra) |
| `pool_id` | string | Piscina do cliente |
| `service_id` | string | Serviço do catálogo |
| `service_name` | string? | **Novo (D-23).** Nome do serviço no momento da marcação. Um reagendamento preenche-o se faltar |
| `service_price` | number? | **Novo (D-23).** `base_price` do serviço no momento, com IVA |
| `tech_id` | string | `uid` do técnico ou do comercial (vistorias) |
| `tech_name` | string? | **Novo (D-23).** Nome do colaborador; atualizado ao reagendar para outro colaborador |
| `client_name` | string? | Previsto para poupar leituras; a App Guimágua lê-o se existir, mas **o backoffice não o grava** (a App lê a ficha) |
| `date` | timestamp | Início. Entre as 08:00 e as 19:00 de Lisboa, posterior ao momento atual |
| `end_date` | timestamp | Fim previsto = início + `default_duration_min`; tem de acabar no mesmo dia, até às 19:00 |
| `notes` | string | Notas do agendamento, até 500 caracteres |
| `ticket_id` | string? | Pedido de origem, quando a visita nasce de um pedido (D-20, passos 2 e 8) |
| `status` | enum | Gravado `scheduled`. O backoffice só cancela (`cancelled`) visitas ainda `scheduled` |
| `checkin_timestamp` | timestamp? | Gravado `null` |
| `checklist_results` | map | Gravado `{}` |
| `anomaly_reported` | boolean | Gravado `false` |
| `photo_paths` | string[] | Gravado `[]` |
| `report_pdf_path` | string? | Gravado `null`. **Sem uso** desde a D-24: ninguém o preenche |
| `created_at`, `updated_at` | timestamp | |

Não há sobreposição para o mesmo colaborador: a agenda bloqueia uma marcação que se cruze com outra visita não cancelada dele (RF-WEB04), e avisa quando o stock projetado dos produtos previstos não chega.

### Campos gravados pela App Guimágua (intervenção do técnico)

| Campo | Tipo | Momento | Regras e notas |
|---|---|---|---|
| `status` | enum | Check-in / fecho | `in_progress` no check-in; `completed` no fecho |
| `checkin_timestamp` | timestamp | Check-in | |
| `checklist_results` | map<string, boolean> | Durante | Chave = texto do passo (escrito com `FieldPath`, para aceitar pontos e acentos) |
| `tech_notes` | string? | Durante / fecho | Notas do técnico para o relatório, até 500 caracteres. Não substitui `notes`, que é do backoffice |
| `consumables_used` | `{ consumable_id, quantity_used, name?, unit?, unit_price? }[]` | Durante / fecho | Produtos gastos. `name`, `unit` e `unit_price` são **novos (D-23)**: valores do inventário no fecho |
| `photo_paths` | string[] | Durante | `appointments/{id}/photos/before.jpg`, `after.jpg` e `extra_<epoch>.jpg` (com `arrayUnion`/`arrayRemove`) |
| `signature_path` | string? | Fecho | `appointments/{id}/photos/signature.png`, só se o cliente estava presente |
| `anomaly_reported` | boolean | Durante | `true` quando o técnico reporta uma avaria nesta visita (D-20) |
| `checkout_timestamp` | timestamp | Fecho | Hora de conclusão |
| `updated_at` | timestamp | Sempre | |

**Fecho atómico (RNF-TEC02).** Num único `WriteBatch`, a App: passa a visita a `completed` com `checkout_timestamp`, `tech_notes` e `consumables_used`; cria a `pool_reading`; atualiza cada artigo gasto (`stock_quantity` − gasto; `projected_stock` + previsto − gasto, ambos com `increment`); e cria um `stock_movements` por artigo. Funciona offline: o batch fica na fila do Firestore e é enviado quando houver rede.

Numa visita de **diagnóstico** (com `ticket_id` de uma avaria à espera de diagnóstico), a App só deixa concluir depois de o diagnóstico estar registado no pedido (D-20).

### Campos gravados pela App Guimágua (vistoria comercial, D-21)

| Campo | Tipo | Regras e notas |
|---|---|---|
| `status`, `checkin_timestamp`, `checkout_timestamp` | | Como na intervenção |
| `checklist_results` | map | Checklist estrutural do serviço de vistoria |
| `photo_paths` | string[] | `appointments/{id}/survey/site.jpg` (foto do local, obrigatória para concluir) e `…/survey/simulation.jpg` (simulação escolhida, opcional) |
| `survey.project_type` | enum | `new_build` (obra nova), `renovation` (remodelação), `new_client` (cliente angariado). Obrigatório para concluir |
| `survey.pool_shape` | enum? | `rectangular`, `freeform` (forma livre), `roman_steps` (com escada romana) |
| `survey.length_m`, `survey.width_m` | number? | Medidas aproximadas, 1 a 50 m |
| `survey.client_wishes` | string | O que o cliente pretende, até 2000 caracteres |
| `survey.simulations_generated` | number | Simulações por IA geradas (`increment`), no máximo 5 por vistoria |

### Ciclo de vida

```mermaid
stateDiagram-v2
    [*] --> scheduled : BO marca
    scheduled --> scheduled : BO reagenda
    scheduled --> cancelled : BO cancela (devolve stock projetado)
    scheduled --> in_progress : AG check-in
    in_progress --> completed : AG fecho atómico
    completed --> [*]
    cancelled --> [*]
```

## `tickets`: pedidos

Pedidos de assistência, de orçamento e de manutenção, e as avarias (D-20). Criados na App Cliente, pelo técnico na App Guimágua (avarias) e no backoffice.

### Campos de todos os pedidos

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `client_id` | string | BO, AC, AG-T | Id da **ficha** (não o `uid`) |
| `pool_id` | string | BO, AC, AG-T | Piscina da mesma ficha |
| `category` | enum | BO, AC, AG-T | `breakdown` (avaria: fluxo da D-20), `quote` (orçamento comercial), `maintenance` (manutenção) |
| `description` | string | BO, AC, AG-T | 10–1000 caracteres no backoffice. Nas avarias é o resumo de todas (uma linha por avaria) |
| `status` | enum | todos | `pending` (pendente de triagem), `in_analysis` (em triagem), `responded` (respondido) |
| `priority` | enum | todos | `low`, `normal`, `high`. O backoffice cria com `normal`; nas avarias é a mais alta das agrupadas |
| `photo_paths` | string[] | AC, AG-T | `tickets/{id}/anomaly_<epoch>.jpg` (avarias) ou `tickets/{id}/photo_<epoch>.jpg` (outros pedidos da App Cliente) |
| `response_message` | string? | BO, AG-T | Resposta ao cliente. Obrigatória para passar a `responded` |
| `responded_at` | timestamp? | BO, AG-T | |
| `appointment_id` | string? | BO | Visita mais recente marcada a partir do pedido |
| `created_at`, `updated_at` | timestamp | todos | |

Transições do `status` no backoffice (sempre numa transação que confirma o estado anterior): `pending → in_analysis → responded`. Marcar uma visita a partir de um pedido `pending` passa-o a `in_analysis`. O SLA de triagem é de 24 horas desde `created_at` (crítico a 6 horas do fim, atenção a 18).

### Campos das avarias (`category: breakdown`, D-20)

| Campo | Tipo | Quem escreve | Regras e notas |
|---|---|---|---|
| `quote_status` | enum | AC, AG-T, BO | Progresso da avaria; ver o diagrama abaixo. Gravado `awaiting_diagnosis` ao criar. Sem valor (pedidos antigos) = `awaiting_diagnosis` |
| `anomalies` | lista | AC, AG-T | Avarias agrupadas no pedido: `equipment?`, `description`, `priority`, `reported_by` (`uid`), `reported_by_role` (`technician`/`client`), `appointment_id?`, `photo_paths` (até 3), `reported_at` (hora do dispositivo). Acrescentadas com `arrayUnion` |
| `source_appointment_id` | string? | AG-T | Visita em curso onde o técnico encontrou a avaria |
| `reported_by` | string? | AG-T | `uid` do técnico que criou o pedido |
| `diagnosis` | map? | AG-T | `{ confirmed, notes, appointment_id, diagnosed_by, diagnosed_at }`, escrito na visita de diagnóstico |
| `quote_items` | lista | AG-T, BO | Linhas do orçamento técnico: `{ kind, consumable_id?, service_id?, description, quantity, unit_price? }`. `kind`: `part` (peça do inventário), `service` (serviço do catálogo), `labour` (mão de obra: `quantity: 1`, valor total em `unit_price`), `unpriced` (sem preço; o backoffice completa o `unit_price` com o valor do fornecedor) |
| `delivery_estimate` | timestamp? | BO | Previsão de entrega das peças (passo 4) |
| `quote_sent_at` | timestamp? | BO | **Novo.** Quando o orçamento foi enviado ao cliente (passo 5) |
| `quote_decided_at` | timestamp? | BO | **Novo.** Quando o cliente aceitou ou recusou (passo 6) |
| `paid_at` | timestamp? | BO | Data do pagamento antecipado, recebido fora das apps (passo 7, D-19) |

Valores de `anomalies[].equipment`: `filtration_pump`, `filter`, `salt_chlorinator`, `heating`, `lighting`, `electrical_panel`, `cleaning_robot`, `structure`, `other` (opcional nos pedidos do cliente).

```mermaid
stateDiagram-v2
    [*] --> awaiting_diagnosis : avaria reportada (AC ou AG-T)
    awaiting_diagnosis --> not_confirmed : AG-T diagnóstico, avaria não confirmada (pedido fica responded)
    awaiting_diagnosis --> ready : AG-T confirma, tudo com preço
    awaiting_diagnosis --> awaiting_supplier_prices : AG-T confirma, artigos sem preço
    awaiting_supplier_prices --> ready : BO preços do fornecedor
    ready --> ready : BO corrige preços
    ready --> sent_to_client : BO envia (quote_sent_at)
    sent_to_client --> accepted : BO regista aceitação (quote_decided_at)
    sent_to_client --> rejected : BO regista recusa (pedido fica responded)
    accepted --> paid : BO regista pagamento (paid_at)
    paid --> repair_scheduled : BO marca a reparação (pedido fica responded)
    not_confirmed --> [*]
    rejected --> [*]
    repair_scheduled --> [*]
```

**Agrupamento:** cada piscina tem no máximo um pedido de avaria aberto à espera de diagnóstico; as avarias novas juntam-se a ele (D-20). Sem rede, pode nascer um segundo pedido; é aceite.

**O que o cliente vê:** o estado, a resposta e as avarias. Não vê `quote_items` enquanto o orçamento está em preparação (D-20); no relatório de uma reparação aceite vê as linhas e o total (D-23).

## `pool_readings`: leituras manuais

Escritas só pela App Guimágua, no fecho de cada intervenção (uma por visita). O simulador **nunca** escreve aqui (D-22).

| Campo | Tipo | Regras e notas |
|---|---|---|
| `appointment_id` | string | Visita onde foi feita |
| `pool_id` | string | |
| `ph_level` | number | Válido 6,8–8,2 |
| `chlorine_ppm` | number | Válido 0,5–3,0 |
| `temperature_c` | number | Válido 0–45 |
| `salinity_gl` | number? | Só em piscinas de sal |
| `timestamp` | timestamp | `serverTimestamp()` do fecho |
| `source` | string | `manual`. As leituras antigas, sem o campo, contam como manuais (etiqueta "Manual · técnico") |
| `tech_id` | string | `uid` do técnico |
| `telemetry_check` | map? | Comparação com o sensor (D-22): `status` (`ok`, `mismatch` = possível avaria do sensor, `unavailable` = sem telemetria de há 30 minutos ou menos), `metrics` (`ph`, `chlorine`, `temperature`, `salinity` fora da tolerância), `telemetry` (valores do sensor nesse momento, com `source` e `updated_at`) e `tolerances` usadas |

Alertas: a última leitura de cada piscina fora dos limiares de `settings/alert_thresholds` aparece no dashboard (D-12).

## `pool_telemetry/{poolId}`: telemetria em tempo real (D-22)

Um documento por piscina, com o id da piscina, **substituído** a cada envio (5 minutos por omissão). Escrito pelo simulador com o SDK de administração; só leitura nas aplicações.

| Campo | Tipo | Regras e notas |
|---|---|---|
| `pool_id` | string | Igual ao id do documento |
| `client_id` | string | Cópia de `pools.client_id`, para as regras deixarem cada cliente ler só as suas piscinas |
| `ph_level`, `chlorine_ppm`, `temperature_c` | number | Mesmos nomes e intervalos de `pool_readings` |
| `salinity_gl` | number? | Só em piscinas de sal |
| `source` | string | `simulator` nesta fase; `sensor` quando houver sensores |
| `updated_at` | timestamp | `serverTimestamp()` do envio. Mais de 30 minutos = "Sem dados há X min" no backoffice; a App Guimágua não compara com dados mais antigos |
| `recent` | lista | Últimas 10 leituras, da mais recente para a mais antiga: `ph_level`, `chlorine_ppm`, `temperature_c`, `salinity_gl`, `at` (hora dada por quem escreve; o Firestore não aceita `serverTimestamp()` dentro de listas) |

## `settings`: configuração

### `settings/alert_thresholds` (D-11, D-22)

Editado pelo admin no dashboard. Lido pelas três aplicações.

| Campo | Tipo | Inicial | Limites |
|---|---|---|---|
| `ph_min`, `ph_max` | number | 7,2 / 7,6 | Entre 6,8 e 8,2; mínimo < máximo |
| `chlorine_min_ppm`, `chlorine_max_ppm` | number | 1,0 / 2,0 | Entre 0,5 e 3,0 |
| `temperature_min_c`, `temperature_max_c` | number | 22 / 30 | Entre 0 e 45 |
| `sensor_tolerance_ph` | number | 0,3 | > 0 e ≤ 1,0 |
| `sensor_tolerance_chlorine_ppm` | number | 0,5 | > 0 e ≤ 1,0 |
| `sensor_tolerance_temperature_c` | number | 2,0 | > 0 e ≤ 5,0 |
| `sensor_tolerance_salinity_gl` | number | 0,5 | > 0 e ≤ 2,0 |
| `updated_at` | timestamp | | |
| `updated_by` | string | | `uid` do admin |

Sem documento, ou com um valor em falta ou inválido, as aplicações usam os valores iniciais.

### `settings/counters`

Contadores sequenciais, sempre lidos e incrementados numa transação.

| Campo | Tipo | Quem escreve | Notas |
|---|---|---|---|
| `last_client_number` | number | BO, AC | Último `clients.client_number`. A App Cliente só pode somar 1 |
| `last_sku_<categoria>` | number | BO | Último número de SKU de cada categoria (ex.: `last_sku_chemicals`) |
| `updated_at` | timestamp | BO, AC | |

## Resumo dos enums

| Campo | Valores (rótulo PT-PT) |
|---|---|
| `users.role` | `admin` (Administrador), `technician` (Técnico), `commercial` (Comercial), `client` (Cliente) |
| `services.type` | `maintenance` (Manutenção), `repair` (Reparação), `commercial_survey` (Vistoria comercial) |
| `appointments.status` | `scheduled` (Agendado), `in_progress` (Em curso), `completed` (Concluído), `cancelled` (Cancelado) |
| `tickets.category` | `breakdown` (Assistência técnica / avaria), `quote` (Orçamento), `maintenance` (Manutenção) |
| `tickets.status` | `pending` (Pendente de triagem), `in_analysis` (Em triagem), `responded` (Respondido) |
| `tickets.priority` | `low` (Baixa), `normal` (Normal), `high` (Alta) |
| `tickets.quote_status` | `awaiting_diagnosis`, `not_confirmed`, `awaiting_supplier_prices`, `ready`, `sent_to_client`, `accepted`, `rejected`, `paid`, `repair_scheduled` |
| `quote_items[].kind` | `part`, `service`, `labour`, `unpriced` |
| `consumables.category` | `chemicals`, `filtration`, `equipment`, `parts`, `cleaning_accessories`, `other` |
| `stock_movements.type` / `source` | `in`, `out` / `initial_stock`, `manual_adjustment`, `appointment` |
| `pools.pool_type` | `skimmer`, `overflow`, `infinity`, `natural`, `other` |
| `pools.treatment_type` | `chlorine`, `salt`, `other` |
| `survey.project_type` / `pool_shape` | `new_build`, `renovation`, `new_client` / `rectangular`, `freeform`, `roman_steps` |
| `telemetry_check.status` | `ok`, `mismatch`, `unavailable` |
| `pool_telemetry.source` / `pool_readings.source` | `simulator`, `sensor` / `manual` |

## Histórico de alterações ao modelo

| Data | Alteração | Origem |
|---|---|---|
| 24/11/2026 | Modelo da App Android adotado; `photo_drive_ids` → `photo_paths`, `report_pdf_drive_link` → `report_pdf_path` | D-02, D-09 |
| 24/11/2026 | Coleções `settings` e `stock_movements` | D-11, inventário |
| 26/11/2026 | `users.username`, `users.must_change_password` | D-16 |
| 09/12/2026 | `tickets.quote_status`, `anomalies`, `diagnosis`, `quote_items`, `source_appointment_id`, `reported_by`, `delivery_estimate`, `paid_at` | D-20 |
| 09/12/2026 | `appointments.survey` | D-21 |
| 10/12/2026 | Coleção `pool_telemetry`; `pool_readings.source`, `tech_id`, `telemetry_check`; `sensor_tolerance_*` | D-22 |
| 11/12/2026 | `clients.client_number`, `name_lower`, `postal_code`, `city`; `settings/counters` | D-08 (conta do cliente) |
| 14/12/2026 | `tickets.quote_sent_at`, `quote_decided_at` | D-20, passos 5 e 6 |
| 14/12/2026 | `appointments.service_name`, `service_price`, `tech_name`; `consumables_used[].name`, `unit`, `unit_price` | D-23 |
| 14/12/2026 | `appointments.report_pdf_path` deixa de ser preenchido | D-24 |
