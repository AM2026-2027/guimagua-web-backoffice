# Regras de validação

Regras aplicadas **antes de gravar**, tal como estão no código (14/12/2026). A origem é o dicionário de dados da 1.ª fase ([`_arquivo/trello/02-arquitetura-e-dados/dicionario-dados/`](../_arquivo/trello/02-arquitetura-e-dados/dicionario-dados/README.md)), adaptada pelas decisões. Quando um campo é escrito por mais do que uma aplicação, as regras são as mesmas nas duas, para os dados de uma serem aceites pela outra.

As regras do Firestore ([`regras-firestore.md`](regras-firestore.md)) controlam **quem** escreve, não o formato dos valores: a validação é responsabilidade de cada aplicação.

Onde está cada regra:

| Aplicação | Ficheiros |
|---|---|
| Backoffice | `src/features/<modulo>/utils/*Validation.js`, `*Form.js` e `thresholds.js` |
| App Guimágua | `domain/**/…Rules.kt` (`ReadingRules`, `InterventionRules`, `AnomalyRules`, `DiagnosisRules`, `SurveyRules`, `PhotoRules`, `PasswordRules`, `StaffCredentials`) |
| App Cliente | `domain/auth/ClientRules.kt`, `domain/requests/RequestRules.kt` |

## Expressões regulares comuns

| Nome | Expressão | Usada em |
|---|---|---|
| Email | `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$` | Clientes (BO, AC), equipa (BO) |
| Telefone (móvel ou fixo) | `^(?:\+351)?(?:9[1236]\d{7}\|2\d{8})$`, validado sem espaços | Clientes (BO, AC) |
| Telemóvel | `^(?:\+351)?9[1236]\d{7}$` | Equipa (BO) |
| NIF | `^\d{9}$` | Clientes (BO, AC) |
| Código postal | `^\d{4}-\d{3}$` | Clientes (BO, AC) |
| Dimensões | `^\d+(\.\d+)?x\d+(\.\d+)?x\d+(\.\d+)?$`, depois de normalizar | Piscinas (BO) |
| Username | `^[a-z0-9]+(\.[a-z0-9]+)*$` | Equipa (BO, AG) |

## Clientes (`clients`)

| Campo | Regra | Mensagem (PT-PT) |
|---|---|---|
| `name` | Obrigatório, 3–100 caracteres (sem espaços nas pontas) | "O nome deve ter entre 3 e 100 caracteres." |
| `email` | Obrigatório, regex de email; guardado em minúsculas; único (BO verifica antes de gravar) | "Indique um email válido (ex.: nome@exemplo.pt)." |
| `phone` | Obrigatório; sem espaços; regex de telefone | "Telefone inválido: 9 dígitos de móvel (91/92/93/96) ou fixo (2…), com +351 opcional." |
| `address` | Obrigatório | "Indique a morada." |
| `postal_code` | Opcional; `0000-000` | "Formato 0000-000." |
| `city`, `notes` | Opcionais, texto livre | |
| `nif` | Opcional; exatamente 9 dígitos (sem espaços) | "O NIF tem exatamente 9 dígitos." |

**Possíveis duplicados (D-25):** ao criar uma ficha, o backoffice procura fichas com o mesmo telefone (nas formas com e sem `+351`) ou o mesmo NIF e avisa antes de gravar; o admin pode gravar na mesma ("Criar mesmo assim").

## Conta da App Cliente

| Campo | Regra |
|---|---|
| Nome, email, telefone, morada, código postal, NIF | As de `clients` (acima) |
| Palavra-passe | 8+ caracteres, pelo menos uma letra e um número, confirmação igual |
| Email confirmado | Obrigatório antes de ver ou criar qualquer ficha (`email_verified`) |

## Piscinas (`pools`)

| Campo | Regra | Mensagem |
|---|---|---|
| `local_address` | 10+ caracteres | "A morada da instalação deve ter pelo menos 10 caracteres." |
| `dimensions` | Aceita `12,5 X 5 x 1,8` ou `12.5×5×1.8`; normaliza para `12.5x5x1.8`; três medidas > 0 | "Use comprimento x largura x altura em metros, todos maiores que 0 (ex.: 12x5x1.8)." |
| `volume_m3` | Número > 0 (aceita vírgula) e ≤ comprimento × largura × altura | "O volume não pode ser superior a N m³ (comprimento × largura × altura)." |
| `pool_type` | Um dos valores do enum | "Escolha o tipo de piscina." |
| `treatment_type` | Um dos valores do enum | "Escolha o tipo de tratamento." |
| `equipment` | Texto livre; vazios e repetidos são retirados | |

## Equipa (`users` de técnicos e comerciais)

| Campo | Regra |
|---|---|
| `name` | 3+ caracteres |
| `username` | Gerado a partir do nome (D-16); tem de respeitar a regex de username |
| Email da conta | `<local>+<username>@<domínio>`, a partir de `VITE_STAFF_EMAIL_BASE` (um email simples, sem `+`). Sem a variável, o backoffice não cria contas e diz porquê |
| `phone` | Obrigatório; regex de telemóvel |
| `role` | `technician` ou `commercial` |
| `specialties` | Técnicos: pelo menos uma; só valores do enum |
| Palavra-passe nova (App Guimágua) | 8+ caracteres, pelo menos uma letra e um número, confirmação igual |

O admin autenticado não pode alterar o próprio `role` nem desativar a própria conta (o `team` nem mostra a conta `admin`).

## Serviços (`services`)

| Campo | Regra |
|---|---|
| `name` | Obrigatório |
| `type` | Um dos valores do enum |
| `default_duration_min` | Inteiro > 0 |
| `base_price` | Número ≥ 0 |
| `checklist_template` | Cada passo com texto (os vazios têm de ser preenchidos ou removidos) |
| `base_consumables` | Cada linha com `quantity` > 0 |

## Inventário (`consumables` e ajustes)

| Campo | Regra |
|---|---|
| `name` | 3+ caracteres |
| `category`, `unit` | Um dos valores do enum |
| `description`, `supplier` | Obrigatórios |
| `unit_price` | Número ≥ 0; arredondado a 2 casas |
| `min_stock` | Inteiro ≥ 0 |
| `stock_quantity` (só na criação) | Inteiro ≥ 0 |
| Ajuste de stock | Quantidade inteira > 0; uma saída não pode deixar o físico negativo |

## Agenda (`appointments`, backoffice)

| Campo | Regra |
|---|---|
| Cliente, piscina, serviço | Obrigatórios; só clientes, piscinas e serviços ativos |
| Serviço | Tem de ter `default_duration_min` |
| Colaborador | Obrigatório; só ativos. A lista sugere comerciais nas vistorias e técnicos nos outros serviços ("Mostrar todos" alarga a lista) |
| Data e hora | Início posterior ao momento atual, entre as 08:00 e as 19:00 de Lisboa; a visita tem de acabar no mesmo dia, até às 19:00 |
| Sobreposição | Bloqueada: o colaborador não pode ter outra visita não cancelada no mesmo intervalo (encostadas são permitidas) |
| Stock | Aviso (não bloqueia) quando o stock projetado de algum produto previsto não chega |
| `notes` | Até 500 caracteres |

## Pedidos (`tickets`)

| Onde | Regra |
|---|---|
| Backoffice, novo pedido | Cliente e piscina obrigatórios (a piscina tem de ser do cliente); categoria válida; descrição com 10–1000 caracteres |
| Backoffice, resposta | `response_message` obrigatória para passar a `responded` |
| Backoffice, preços do fornecedor | Todas as linhas `unpriced` com preço ≥ 0; previsão de entrega opcional, data válida |
| Backoffice, recusa e pagamento | Motivo da recusa obrigatório; data do pagamento obrigatória |
| App Cliente, avaria | Descrição 10–1000 caracteres; até 3 fotografias por avaria |
| App Guimágua, avaria | Descrição 10–1000 caracteres; até 3 fotografias; até 5 avarias por visita; só numa visita `in_progress` |

## Diagnóstico e orçamento técnico (App Guimágua, D-20)

| Campo | Regra |
|---|---|
| Notas do diagnóstico | 10–1000 caracteres |
| Linhas do orçamento | Até 30; descrição 5–500 caracteres; quantidade 1–999 |
| Mão de obra (`labour`) | Valor manual > 0 e até 100 000 € |
| Quando | Só numa visita `in_progress` ligada a um pedido de avaria `awaiting_diagnosis` |

## Intervenção (App Guimágua)

| Campo | Regra |
|---|---|
| pH | Obrigatório, 6,8–8,2 |
| Cloro (ppm) | Obrigatório, 0,5–3,0 |
| Temperatura (°C) | Obrigatória, 0–45 |
| Salinidade (g/L) | Opcional, 0–10 |
| Comparação com o sensor | Diferença acima da tolerância mostra um aviso, que **não** impede o fecho (D-22) |
| `tech_notes` | Até 500 caracteres |
| Fotografias | "Antes" e "Depois" (uma de cada, substituíveis) e até 4 extra; JPEG comprimido até 1,5 MB (maior lado até 1920 px, qualidade de 85 a 45) |
| Assinatura | Opcional; com pelo menos 8 pontos desenhados |
| Visita de diagnóstico | Não conclui sem o diagnóstico registado |

## Vistoria comercial (App Guimágua, D-21)

| Campo | Regra |
|---|---|
| `survey.project_type` | Obrigatório para concluir |
| Foto do local | Obrigatória para concluir |
| `survey.length_m`, `width_m` | Opcionais, 1–50 m |
| `survey.client_wishes` | Até 2000 caracteres |
| Simulações | Até 5 geradas por vistoria; precisa de rede |

## Limiares e tolerâncias (`settings/alert_thresholds`)

Ver a tabela em [`../modelo-dados.md`](../modelo-dados.md#settingsalert_thresholds-d-11-d-22): cada mínimo e máximo dentro do intervalo válido, mínimo < máximo, e cada tolerância > 0 e até ao máximo indicado.
