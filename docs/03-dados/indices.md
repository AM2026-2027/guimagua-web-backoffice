# Índices do Cloud Firestore

O Firestore cria sozinho um índice por campo. Chega para consultas só com igualdades (`==`, `in`) ou com um intervalo e uma ordenação no **mesmo** campo. Uma consulta que junte igualdades com uma ordenação ou um intervalo **noutro** campo precisa de um **índice composto**, criado na consola (Firestore → Índices). Os índices compostos não custam leituras; só ocupam espaço.

**Quem cria:** o product owner, na consola (como as regras, D-13). Sem o índice, a consulta falha com `failed-precondition` e a mensagem de erro (na consola do browser, ou no Logcat das apps) traz um **link que cria o índice já preenchido**. As aplicações mostram nesse caso uma mensagem própria ("Falta um índice no Firestore para esta consulta…").

## Índices compostos necessários

| # | Coleção | Campos (ordem) | Usado por | Consulta |
|---|---|---|---|---|
| 1 | `appointments` | `tech_id` ↑, `date` ↑ | App Guimágua | Agenda do dia do colaborador (`FirestoreAppointmentRepository`) |
| 2 | `appointments` | `client_id` ↑, `date` ↑ | App Cliente | Próximas visitas (`FirestoreVisitRepository`) |
| 3 | `appointments` | `client_id` ↑, `pool_id` ↑, `status` ↑, `date` ↓ | App Cliente | Histórico de relatórios por piscina (`FirestoreReportRepository`, RF-CLI03) |
| 4 | `appointments` | `pool_id` ↑, `date` ↓ | Backoffice | Atividade da piscina na ficha do cliente (`clientsService.js`) |
| 5 | `appointments` | `pool_id` ↑, `status` ↑, `date` ↓ | Backoffice | Visitas concluídas da piscina no detalhe do pedido (`ticketsService.js`) |
| 6 | `appointments` | `status` ↑, `date` ↓ | Backoffice | Relatórios do período (`reportsService.js`) |
| 7 | `appointments` | `status` ↑, `tech_id` ↑, `date` ↓ | Backoffice | Relatórios filtrados por colaborador |
| 8 | `appointments` | `status` ↑, `service_id` ↑, `date` ↓ | Backoffice | Relatórios filtrados por tipo de serviço |
| 9 | `appointments` | `status` ↑, `tech_id` ↑, `service_id` ↑, `date` ↓ | Backoffice | Relatórios com os dois filtros |
| 10 | `pool_readings` | `pool_id` ↑, `timestamp` ↓ | Backoffice, App Guimágua | Última leitura da piscina |
| 11 | `tickets` | `client_id` ↑, `created_at` ↓ | App Cliente | "Os meus pedidos" (`FirestoreTicketRepository`) |
| 12 | `tickets` | `status` ↑, `created_at` ↑ | Backoffice | Fila de triagem, com ou sem filtro de SLA |
| 13 | `tickets` | `category` ↑, `status` ↑, `created_at` ↑ | Backoffice | Fila de triagem filtrada por categoria |
| 14 | `tickets` | `status` ↑, `responded_at` ↓ | Backoffice | Pedidos respondidos recentemente |
| 15 | `clients` | `is_active` ↑, `created_at` ↓ | Backoffice | Lista de clientes filtrada por estado |
| 16 | `stock_movements` | `type` ↑, `created_at` ↓ | Backoffice | Movimentos de stock filtrados por tipo, nos Relatórios (`reportsService.js`, BO #122) |

Notas:
- Os índices 1, 2, 3 e 11 foram pedidos nos PR das apps; os do backoffice foram sendo criados pelo link do erro durante o desenvolvimento. Antes do teste final, confirmar na consola que existem todos.
- O índice 16 é novo (P-07, 14/12/2026) e ainda tem de ser criado na consola. A rota do dia nos Relatórios usa o índice 1; o detalhe da intervenção (`pool_readings` por `appointment_id`) e os movimentos sem filtro de tipo só usam índices simples.
- A contagem de relatórios "com PDF" (`report_pdf_path != null`) pode pedir mais um índice; com a D-24 essa contagem é sempre 0 (pendente P-03), e o índice só deve ser criado se o erro aparecer.

## Consultas que, de propósito, não precisam de índice composto

Para poupar índices, várias consultas filtram ou ordenam no cliente:

| Onde | O que se faz |
|---|---|
| App Guimágua, stock | Lê os consumíveis ativos e ordena e pesquisa na app |
| App Guimágua e App Cliente, avaria aberta | Só igualdades (`pool_id`, `category`, `quote_status`, e `client_id` na App Cliente); o Firestore junta os índices simples |
| App Guimágua, visita em curso | Igualdades em `tech_id` e `status` |
| App Cliente, leituras do relatório | Igualdades em `pool_id` e `appointment_id` |
| Backoffice, inventário e catálogo | Ordena por `name` e filtra os inativos no cliente (evita `is_active` + `name`) |
| Backoffice, agenda | Só o intervalo em `date`; o colaborador filtra-se no cliente |
| Backoffice, equipa | `role in [...]`; os inativos filtram-se no cliente |
| Backoffice, possíveis duplicados | Igualdade em `phone` (`in`, com e sem `+351`) e em `nif`, cada uma com `limit 5` |
