# Modelo de dados oficial — Cloud Firestore

**Fonte de verdade** para coleções e campos, partilhada pelo Backoffice Web e pelas apps Android.
Coleções: `users`, `clients`, `pools`, `services`, `consumables`, `stock_movements` (nova, inventário), `appointments`, `tickets`, `pool_readings` e `settings` (nova, D-11).
Base: diagrama de classes de domínio da app (`docs/02-arquitetura-e-dados/diagramas-classes-mobile/05-global/diagrama-01.puml`, card #112). Decisão D-02 em `docs/decisoes.md`.

Prevalece sobre:
- os nomes em português do modelo #30 e do dicionário de dados (`clientes`, `piscinas`, `utilizadores`…);
- os nomes das specs de implementação do backoffice (`agenda_events`, `services_catalog`, `inventory`, piscina dentro de `clients`).

As **regras de validação** (regex, intervalos, comprimentos) continuam a vir do dicionário de dados: `docs/02-arquitetura-e-dados/dicionario-dados/`.

Legenda da coluna Origem:
- **base**: campo do modelo Android, não renomear nem remover;
- **proposto**: campo pedido pelos ecrãs/specs do backoffice, ainda a validar com a equipa Android. Ao usá-lo, assinalar no plano e no PR.

- **alterado**: campo do modelo Android renomeado por uma decisão; comunicar à equipa Android.
- **novo**: campo acrescentado por uma decisão ou por um módulo de uma das equipas; comunicar à outra equipa.

Convenções:
- nomes em inglês `snake_case`;
- ids de documento gerados pelo Firestore, exceto em `users`, onde o id é o `uid` do Auth;
- `created_at`/`updated_at` com `serverTimestamp()`;
- **valores de enums em minúsculas `snake_case` (D-07)**;
- ficheiros no Firebase Storage referenciados por **caminho**, não por URL (D-09).

---

## `users/{uid}`: contas do sistema (admin, técnicos, comerciais, clientes)

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `email` | string | base | Igual ao do Firebase Auth |
| `name` | string | base | |
| `role` | enum | base | `admin`, `client`, `technician`, `commercial`. As contas de técnicos e comerciais são criadas pelo admin no módulo `team` (D-08) |
| `specialties` | string[] | base | Aptidões/especialidades (ids de `services` ou tipologias) |
| `fcm_token` | string? | base | Gerido pelas apps; o backoffice não altera |
| `is_active` | boolean | base | Soft delete |
| `phone` | string | proposto | Telemóvel PT (regex do dicionário, secção Técnicos) |
| `vehicle_plate` | string? | proposto | Matrícula (`AA-00-AA`). Não é usado pelo backoffice: a viatura passa a ser atribuída no agendamento (D-16) |
| `username` | string | novo (D-16) | Nome de utilizador para a App Guimágua (`primeiro.ultimo`, minúsculas sem acentos, único). O email da conta é `<local>+<username>@<domínio>` com a base de `VITE_STAFF_EMAIL_BASE`. Não muda depois de criado |
| `must_change_password` | boolean | novo (D-16) | `true` quando a conta é criada ou a palavra-passe é reposta pelo admin; a App obriga a mudar a palavra-passe e põe o campo a `false`. As regras do Firestore têm de deixar o próprio utilizador alterar só este campo (para `false`) e o `updated_at`, que a App também escreve; sem o `updated_at`, a escrita é recusada e a App volta a pedir a palavra-passe em cada login |
| `created_at`, `updated_at` | timestamp | proposto | |

## `clients`: clientes (proprietários)

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `user_id` | string? | base | `uid` da conta da App Cliente; `null` se criado no backoffice sem conta |
| `name` | string | base | 3–100 caracteres |
| `email` | string | base | Único (validar no serviço antes de gravar) |
| `phone` | string | base | `+351` opcional + 9 dígitos (móvel ou fixo) |
| `address` | string | base | Morada de faturação |
| `is_active` | boolean | base | Soft delete |
| `nif` | string? | proposto | Exatamente 9 dígitos |
| `notes` | string? | proposto | |
| `client_number` | number? | novo | Número sequencial do cliente, do contador `settings/counters.last_client_number`, lido e incrementado na mesma transação em que a ficha é criada (backoffice e App Cliente). Sem contador, a ficha fica sem número |
| `name_lower` | string | novo | Nome em minúsculas e sem acentos, para a pesquisa por prefixo no backoffice |
| `postal_code`, `city` | string? | novo | Código postal (`0000-000`) e localidade, opcionais |
| `created_at`, `updated_at` | timestamp | proposto | |

**Conta na App Cliente (D-08).** O cliente cria a conta na App (`users/{uid}` com `role: client` e `is_active: true`) e confirma o email antes de ver qualquer ficha. Depois de confirmado:

- se existe uma ficha com o mesmo email e `user_id: null` (criada no backoffice), a App só preenche o `user_id`;
- se não existe, o cliente preenche a morada (código postal, localidade e NIF opcionais) e a App cria a ficha com `user_id`, `name_lower` e o próximo `client_number`;
- se a ficha com esse email já tem outro `user_id`, a App não entra e pede para contactar a Guimágua.

Uma ficha desativada (`is_active: false`) fica ligada à conta, mas o cliente não entra. Regras (D-13), publicadas pelo product owner:

- `users/{uid}`: o próprio cria o perfil só com `role: 'client'`, `is_active: true` e o email da conta;
- `clients`: o cliente lê a ficha com o seu `user_id`, ou a ficha com o seu email depois de o confirmar (`email_verified`); liga a ficha (só `user_id` e `updated_at`, e só se estava `null`); cria a ficha com o seu `user_id`, o seu email confirmado, `is_active: true` e o `client_number` igual ao contador depois da transação;
- `settings/counters`: qualquer conta lê; a App Cliente só pode somar 1 a `last_client_number`.

## `pools`: piscinas (um cliente pode ter várias, RF-WEB01)

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `client_id` | string | base | Ref. a `clients` |
| `local_address` | string | base | ≥ 10 caracteres |
| `dimensions` | string | base | Formato `LxP` (ex.: `12x5`, `10.5x4`) |
| `volume_m3` | number | base | > 0 |
| `treatment_type` | string | base | Ex.: cloro, sal |
| `equipment` | string[] | base | Equipamentos instalados |
| `name` | string | proposto | Rótulo para o seletor de piscinas da app (ex.: "Piscina Exterior") |
| `is_active` | boolean | proposto | |
| `notes` | string? | proposto | Notas técnicas |
| `created_at`, `updated_at` | timestamp | proposto | |

## `services`: catálogo de tipos de serviço

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `name` | string | base | |
| `type` | enum | base | `maintenance` (manutenção), `repair` (reparação), `commercial_survey` (vistoria comercial) |
| `default_duration_min` | number | base | Usar em vez de `estimated_duration_min` da spec antiga |
| `checklist_template` | string[] | base | Ordem = ordem da checklist |
| `is_active` | boolean | base | |
| `description` | string? | proposto | |
| `base_price` | number | proposto | Euros, **com IVA incluído** (D-20); formatar com `Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' })`. No orçamento técnico, é o preço das linhas `service` |
| `base_consumables` | `{ consumable_id, quantity }[]` | proposto | "Produtos obrigatórios" do editor de serviço; relação Service–Consumable do diagrama |
| `created_at`, `updated_at` | timestamp | proposto | |

## `consumables`: consumíveis, materiais e stock

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `name` | string | base | |
| `unit` | string | base | L, kg, un… |
| `stock_quantity` | number | base | Stock físico |
| `projected_stock` | number | base | Stock projetado = físico − comprometido. Atualizado pelo serviço da agenda (D-10) |
| `is_active` | boolean | base | Inativação segura (nunca apagar) |
| `description` | string? | proposto | |
| `unit_price` | number | proposto | Euros, **com IVA incluído** (D-20). Preço das peças no orçamento técnico |
| `min_stock` | number | proposto | Limiar de rutura |
| `sku`, `category`, `supplier` | string? | proposto | |
| `created_at`, `updated_at` | timestamp | proposto | |

## `appointments`: agendamentos e intervenções (a agenda usa esta coleção, não `agenda_events`)

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `pool_id` | string | base | |
| `tech_id` | string | base | `uid` do técnico ou comercial |
| `service_id` | string | base | |
| `date` | timestamp | base | Início previsto (apresentar em `Europe/Lisbon`) |
| `checkin_timestamp` | timestamp? | base | Preenchido pela app |
| `status` | enum | base | `scheduled` (agendado), `in_progress` (em curso), `completed` (concluído), `cancelled` (cancelado) |
| `checklist_results` | map<string, boolean> | base | Preenchido pela app |
| `notes` | string | base | Notas do agendamento, escritas pelo backoffice (até 500 caracteres) |
| `anomaly_reported` | boolean | base | |
| `photo_paths` | string[] | alterado (era `photo_drive_ids`, D-09) | Caminhos no Storage: `appointments/{id}/photos/…` ou `…/survey/…`. Na intervenção, a App usa `photos/before.jpg`, `photos/after.jpg` e `photos/extra_<epoch>.jpg`; na vistoria comercial, `survey/site.jpg` (foto do local) e `survey/simulation.jpg` (simulação escolhida, D-21) |
| `report_pdf_path` | string? | alterado (era `report_pdf_drive_link`, D-09) | `appointments/{id}/report.pdf`, gerado pelo backoffice (RF-WEB08) |
| `consumables_used` | `{ consumable_id, quantity_used }[]` | proposto | `ConsumableUsage` embebido no diagrama, sem nome de campo definido |
| `end_date` | timestamp? | proposto | Fim previsto; alternativa: `date + services.default_duration_min` |
| `client_id` | string | proposto | Desnormalizado para filtros sem leituras extra |
| `ticket_id` | string? | proposto | Quando o agendamento nasce de um pedido |
| `client_name`, `tech_name` | string | proposto | Desnormalização opcional para poupar leituras (quotas gratuitas) |
| `tech_notes` | string? | novo (App, checkin-execucao) | Notas do técnico para o relatório (até 500 caracteres), escritas pela App durante a intervenção. Não substitui `notes`, que é do backoffice |
| `signature_path` | string? | novo (App, finalizacao-evidencias) | Assinatura do cliente no Storage (`appointments/{id}/photos/signature.png`, PNG). Só existe quando o cliente estava presente na conclusão |
| `checkout_timestamp` | timestamp? | novo (App, finalizacao-evidencias) | Hora em que o técnico concluiu a intervenção, a par do `checkin_timestamp` |
| `survey` | `{ project_type?, pool_shape?, length_m?, width_m?, client_wishes, simulations_generated }`? | novo (App, vistoria-comercial, D-21) | Só nas vistorias comerciais. `project_type`: `new_build` (obra nova), `renovation` (remodelação), `new_client` (cliente angariado); `pool_shape`: `rectangular`, `freeform`, `roman_steps` (com escada romana); medidas em metros (1 a 50, opcionais); `client_wishes` até 2000 caracteres; `simulations_generated`: simulações geradas por IA (máximo 5) |
| `created_at`, `updated_at` | timestamp | proposto | |

Ciclo de vida: `docs/02-arquitetura-e-dados/diagrama-estados-servico/`. Regras do agendamento (RF-WEB04): bloquear sobreposição de horário para o mesmo colaborador e alertar para rutura de stock projetado.

Conclusão da intervenção (App, finalizacao-evidencias): numa única escrita atómica (batch, RNF-TEC02), a App passa o `status` a `completed` com `checkout_timestamp`, cria a `pool_reading`, abate o stock (D-10: `consumables.stock_quantity` desce o gasto e `projected_stock` soma previsto − gasto, ambos com `increment`) e regista um `stock_movements` por produto gasto.

Conclusão da vistoria comercial (App, vistoria-comercial, D-21): numa só escrita, a App passa o `status` a `completed` com `checkout_timestamp` e grava os dados finais de `survey`. Exige o tipo de projeto e a foto do local (`photo_paths` com `survey/site.jpg`); a simulação é opcional.

## `stock_movements`: movimentos de stock (coleção nova, inventário)

Registo das entradas e saídas de stock físico, escrito na mesma escrita atómica que altera o stock. O módulo `reports` tem um painel "Movimentos de stock" para o consultar.

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `consumable_id` | string | novo (inventory) | |
| `consumable_sku`, `consumable_name`, `unit` | string? | novo (inventory) | Dados do artigo no momento do movimento, para o histórico não depender de leituras extra |
| `type` | enum | novo (inventory) | `in` (entrada), `out` (saída) |
| `quantity` | number | novo (inventory) | Sempre positiva |
| `stock_before`, `stock_after` | number? | novo (inventory) | Stock físico antes e depois. Nos movimentos da App são os valores que a App conhecia (cache), por isso podem ser aproximados |
| `source` | enum | novo (inventory) | `initial_stock` (criação do artigo), `manual_adjustment` (ajuste no backoffice), `appointment` (conclusão de uma intervenção na App) |
| `reason` | string? | novo (inventory) | Motivo do ajuste manual |
| `appointment_id` | string? | novo (App, finalizacao-evidencias) | Intervenção que gastou o produto, quando `source` é `appointment` |
| `created_by` | string | novo (inventory) | `uid` de quem fez o movimento (admin ou técnico) |
| `created_at` | timestamp | novo (inventory) | |

## `tickets`: pedidos de assistência e orçamento (criados na App Cliente, pelo técnico na App Guimágua e manualmente no backoffice)

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `client_id` | string | base | |
| `pool_id` | string | base | |
| `category` | string | base | Minúsculas `snake_case`: `breakdown` (avaria/anomalia: fluxo técnico da D-20), `quote` (orçamento comercial), `maintenance` |
| `description` | string | base | |
| `status` | enum | base | `pending` (pendente), `in_analysis` (em análise), `responded` (respondido). Um `breakdown` com a avaria não confirmada no diagnóstico fica logo `responded` (D-20) |
| `priority` | string | base | Minúsculas `snake_case` (ex.: `low`, `normal`, `high`) |
| `photo_paths` | string[] | alterado (era `photo_drive_ids`, D-09) | Fotos do pedido: `tickets/{id}/…`. Nas avarias, `tickets/{id}/anomaly_<epoch>.jpg` (todas as fotografias de `anomalies`, D-20) |
| `created_at` | timestamp | base | |
| `response_message` | string? | proposto | Resposta do gestor |
| `responded_at`, `updated_at` | timestamp? | proposto | |
| `appointment_id` | string? | proposto | Visita mais recente marcada a partir do pedido (diagnóstico ou reparação); cada visita aponta para o pedido com `appointments.ticket_id` |
| `source_appointment_id` | string? | novo (D-20) | Visita onde o técnico encontrou a anomalia (tickets criados na App Guimágua) |
| `reported_by` | string? | novo (D-20) | `uid` do técnico que criou o ticket |
| `anomalies` | `{ equipment?, description, priority, reported_by, reported_by_role, appointment_id?, photo_paths, reported_at }[]` | novo (D-20) | Avarias agrupadas no ticket (técnico e cliente). `equipment`: `filtration_pump`, `filter`, `salt_chlorinator`, `heating`, `lighting`, `electrical_panel`, `cleaning_robot`, `structure`, `other` (opcional nos pedidos do cliente); `priority`: `low`, `normal`, `high`; `reported_by_role`: `technician` ou `client`; `reported_at`: timestamp do dispositivo |
| `quote_status` | enum? | novo (D-20) | Progresso do orçamento técnico de um `breakdown`: `awaiting_diagnosis`, `not_confirmed`, `awaiting_supplier_prices`, `ready`, `sent_to_client`, `accepted`, `rejected`, `paid`, `repair_scheduled`. Gravado `awaiting_diagnosis` ao criar um `breakdown` (é assim que se encontra o ticket aberto da piscina, D-20); sem valor nos tickets antigos = `awaiting_diagnosis` |
| `diagnosis` | map? | novo (D-20) | Escrito pelo técnico na visita de diagnóstico: `{ confirmed: boolean, notes: string, appointment_id, diagnosed_by (uid), diagnosed_at }` |
| `quote_items` | `{ kind, consumable_id?, service_id?, description, quantity, unit_price? }[]` | novo (D-20) | Linhas do orçamento técnico. `kind`: `part` (peça do inventário), `service` (serviço tabelado do catálogo), `labour` (mão de obra escrita pelo técnico: descrição do trabalho, `quantity: 1` e o valor total), `unpriced` (artigo sem preço, completado pelo backoffice). Ver a D-20. `unit_price` em euros, **com IVA incluído** |
| `delivery_estimate` | timestamp? | proposto (D-20) | Previsão de entrega das peças, preenchida pelo backoffice depois de falar com o fornecedor |
| `paid_at` | timestamp? | proposto (D-20) | Pagamento antecipado registado no backoffice (recebido fora das apps, D-19) |

## `pool_readings`: leituras físico-químicas

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `appointment_id` | string | base | |
| `pool_id` | string | base | |
| `ph_level` | number | base | Válido 6.8–8.2; alerta fora dos limiares de `settings/alert_thresholds` (D-11, D-12) |
| `chlorine_ppm` | number | base | Válido 0.5–3.0 |
| `temperature_c` | number | base | Válido 0–45 |
| `salinity_gl` | number? | base | |
| `timestamp` | timestamp | base | |
| `source` | string | novo (D-22) | `manual` (técnico, App Guimágua). As leituras antigas, sem este campo, contam como manuais. O backoffice mostra a etiqueta "Manual · técnico" |
| `tech_id` | string | novo (D-22) | `uid` do técnico que fez a leitura, para a etiqueta "Manual · técnico" sem ler o agendamento. As leituras antigas não o têm |
| `telemetry_check` | map? | novo (D-22) | Comparação com o sensor no fecho: `status` (`ok`, `mismatch` = possível avaria do sensor, `unavailable` = sem telemetria com 30 minutos ou menos), `metrics` (lista: `ph`, `chlorine`, `temperature`, `salinity`), `telemetry` (`ph_level`, `chlorine_ppm`, `temperature_c`, `salinity_gl`, `source`, `updated_at`: o valor do sensor nesse momento) e `tolerances` (as tolerâncias usadas) |

## `pool_telemetry/{poolId}`: telemetria em tempo real (coleção nova, D-22)

Um documento por piscina, com o id da piscina, substituído a cada envio. Nesta fase é escrito pelo simulador (`guimagua-simulador`); quando houver sensores, são eles que o escrevem. Só leitura no backoffice e nas apps. Comunicar à equipa Android (a App Cliente mostra estes valores, RF-CLI01).

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `pool_id` | string | novo (D-22) | Igual ao id do documento |
| `client_id` | string | novo (D-22) | Cópia de `pools.client_id`, para as regras deixarem cada cliente ler só as suas piscinas sem leituras extra |
| `ph_level` | number | novo (D-22) | Mesmos nomes e intervalos válidos de `pool_readings`; alerta fora dos limiares de `settings/alert_thresholds` |
| `chlorine_ppm` | number | novo (D-22) | |
| `temperature_c` | number | novo (D-22) | |
| `salinity_gl` | number? | novo (D-22) | |
| `source` | string | novo (D-22) | `simulator` (nesta fase) ou `sensor` |
| `updated_at` | timestamp | novo (D-22) | `serverTimestamp()` do envio; um valor antigo indica que o simulador (ou o sensor) parou |
| `recent` | array | novo (D-22) | Últimas 10 leituras, da mais recente para a mais antiga: `ph_level`, `chlorine_ppm`, `temperature_c`, `salinity_gl`, `at` (timestamp do envio, dado por quem escreve: o Firestore não aceita `serverTimestamp()` dentro de listas). O backoffice mostra-as com a etiqueta "Sensor" |

## `settings/alert_thresholds`: limiares de alerta (coleção nova, D-11)

Documento único, editado pelo admin no módulo `dashboard`. Comunicar à equipa Android (a App Cliente usa os mesmos limiares nos alertas).

| Campo | Tipo | Origem | Notas |
|---|---|---|---|
| `ph_min`, `ph_max` | number | novo (D-11) | Valores iniciais 7.2 e 7.6 (RF-WEB05) |
| `chlorine_min_ppm`, `chlorine_max_ppm` | number | novo (D-11) | Têm de estar dentro do intervalo válido 0.5–3.0 |
| `temperature_min_c`, `temperature_max_c` | number | novo (D-11) | Têm de estar dentro do intervalo válido 0–45 |
| `sensor_tolerance_ph` | number | novo (D-22) | Diferença máxima entre a leitura manual e o sensor. Inicial 0,3; maior do que 0 e no máximo 1,0 |
| `sensor_tolerance_chlorine_ppm` | number | novo (D-22) | Inicial 0,5; no máximo 1,0 |
| `sensor_tolerance_temperature_c` | number | novo (D-22) | Inicial 2,0; no máximo 5,0 |
| `sensor_tolerance_salinity_gl` | number | novo (D-22) | Inicial 0,5; no máximo 2,0 |
| `updated_at` | timestamp | novo (D-11) | |
| `updated_by` | string | novo (D-11) | `uid` do admin |

## Ficheiros (Firebase Storage, D-09)

Caminhos: `tickets/{ticketId}/…`, `appointments/{appointmentId}/photos/…`, `appointments/{appointmentId}/survey/…`, `appointments/{appointmentId}/report.pdf`. Exige o plano Blaze (ativo, D-14). A assinatura do cliente fica em `appointments/{appointmentId}/photos/signature.png`, para usar as mesmas regras do Storage que as fotos da intervenção.

## Relações

- Um `client` tem várias `pools`; uma `pool` tem vários `appointments` e vários `tickets`, e um documento `pool_telemetry` (o mesmo id).
- Um `appointment` tem um `service` e um técnico (`users`); regista várias `pool_readings` e vários `consumables_used`.
- Um `service` prevê `base_consumables`.
- Um `consumable` tem vários `stock_movements`; os que a App regista ao concluir uma intervenção apontam para o `appointment` (`appointment_id`).
- Um `user` com role `client` pode estar ligado a um `client` (`clients.user_id`).
