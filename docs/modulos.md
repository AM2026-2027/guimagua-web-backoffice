# Mapa de módulos do Backoffice Web

O ponto de partida para planear trabalho num módulo (é o que o `/novo-modulo` lê). Caminhos relativos a `docs/`.

**Antes de planear, ler só o que é do módulo:** o documento do módulo em `04-backoffice/`, os protótipos (abrir os PNG), os requisitos indicados em [`01-requisitos/requisitos.md`](01-requisitos/requisitos.md), [`modelo-dados.md`](modelo-dados.md), [`03-dados/validacoes.md`](03-dados/validacoes.md) e as decisões indicadas em [`decisoes.md`](decisoes.md). A arquitetura geral está em [`02-arquitetura/backoffice.md`](02-arquitetura/backoffice.md).

| Módulo (pasta) | Rota | Grupo | Serviço | Documento | Protótipos | Escreve em | Lê de |
|---|---|---|---|---|---|---|---|
| `dashboard` | `/dashboard` | A | `dashboardService.js` | [`dashboard.md`](04-backoffice/dashboard.md) | [`dashboard/`](04-backoffice/prototipos/dashboard/) | `settings/alert_thresholds` | `appointments`, `tickets`, `pool_readings`, `pool_telemetry`, `consumables`, `users`, `clients`, `pools`, `services` |
| `tickets` | `/tickets` | A | `ticketsService.js` | [`pedidos.md`](04-backoffice/pedidos.md) | [`tickets/`](04-backoffice/prototipos/tickets/) | `tickets` | `clients`, `pools`, `appointments`, `consumables`, `services` |
| `agenda` | `/agenda` | A | `agendaService.js` | [`agenda.md`](04-backoffice/agenda.md) | [`agenda/`](04-backoffice/prototipos/agenda/) | `appointments`, `consumables.projected_stock`, `tickets` (marcação do diagnóstico) | `users`, `clients`, `pools`, `services`, `consumables`, `tickets` |
| `reports` | `/reports` | A | `reportsService.js` | [`relatorios.md`](04-backoffice/relatorios.md) | — | — | `appointments`, `pool_readings`, `stock_movements`, `consumables`, `clients`, `pools`, `users`, `services`; Storage |
| `clients` | `/clients` | B | `clientsService.js` | [`clientes.md`](04-backoffice/clientes.md) | [`clients/`](04-backoffice/prototipos/clients/) | `clients`, `pools`, `settings/counters` | `appointments`, `pool_readings`, `pool_telemetry`, `users` |
| `team` | `/team` | B | `userService.js` (extensões) | [`equipa.md`](04-backoffice/equipa.md) | [`team/`](04-backoffice/prototipos/team/) | `users`, Auth (instância secundária) | `appointments` |
| `services-catalog` | `/services` | B | `servicesCatalogService.js` | [`servicos.md`](04-backoffice/servicos.md) | [`services-catalog/`](04-backoffice/prototipos/services-catalog/) | `services` | `consumables` |
| `inventory` | `/inventory` | B | `inventoryService.js` | [`inventario.md`](04-backoffice/inventario.md) | [`inventory/`](04-backoffice/prototipos/inventory/) | `consumables`, `stock_movements`, `settings/counters` (SKU) | `appointments`, `services` |
| `auth` (partilhado) | `/auth` | — | `authService.js`, `userService.js` | [`autenticacao.md`](04-backoffice/autenticacao.md) | [`auth/`](04-backoffice/prototipos/auth/) | — | `users/{uid}` |

As primeiras versões dos protótipos estão em [`04-backoffice/prototipos/00-iniciais/`](04-backoffice/prototipos/00-iniciais/). As specs originais dos cards do Trello estão em `_arquivo/trello/04-backoffice-web/<pasta>/implementacao/`: são anteriores às decisões e os nomes de coleções podem estar desatualizados (prevalece `modelo-dados.md`).

## Requisitos e decisões por módulo

| Módulo | Requisitos | User stories | Decisões |
|---|---|---|---|
| `dashboard` | RF-WEB05, RNF-WEB01 | — | D-11, D-12, D-22 |
| `tickets` | RF-WEB06, RF-TEC04, RF-CLI02 | US07 | D-07, D-09, D-20 |
| `agenda` | RF-WEB04 | US06 | D-07, D-10, D-20 |
| `reports` | RF-WEB07, RF-WEB08, RF-COM03 | US10 | D-09, D-21, D-22, D-23, D-24 |
| `clients` | RF-WEB01 | US01, US02 | D-08, D-25 |
| `team` | RF-WEB02 | US04 | D-08, D-16, D-18 |
| `services-catalog` | RF-WEB03 | US05 | D-07, D-23 |
| `inventory` | RF-WEB03 | US03, US09 | D-10 |
| `auth` | RNF-GLB01 | — | D-01, D-08 |

## Diagramas

Os diagramas de sequência e de estados atualizados estão em [`02-arquitetura/sequencias.md`](02-arquitetura/sequencias.md) e [`02-arquitetura/estados.md`](02-arquitetura/estados.md). Os da 1.ª fase estão em `_arquivo/trello/02-arquitetura-e-dados/`.
