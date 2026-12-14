# Dashboard

**Rota:** `/dashboard` (página inicial) · **Grupo:** A · **Pasta:** `src/features/dashboard/` · **Serviço:** `dashboardService.js` · **Requisitos:** RF-WEB05 · **Decisões:** D-11, D-12, D-22 · **PR:** #52, #53, #93, #97 · **Protótipo:** [`prototipos/dashboard/ecra-dashboard.png`](prototipos/dashboard/ecra-dashboard.png)

Visão do dia e alertas centralizados.

## Ecrã

| Bloco | Conteúdo | Ações |
|---|---|---|
| **Indicadores** | Pedidos em aberto, Intervenções hoje, Clientes ativos, Stock crítico, Alertas do sensor | — |
| **Sensores em tempo real** | Telemetria de todas as piscinas ativas (pH, cloro, temperatura, salinidade), com a tendência, os valores fora dos limiares destacados e "Sem dados há X min" quando o último envio tem mais de 30 minutos | "Ver ficha" |
| **Alertas das leituras manuais** | Piscinas cuja última leitura do técnico está fora dos limiares (D-12), com os valores e a origem | "Configurar limiares", "Ver ficha", "Agendar visita" |
| **Possíveis avarias de sensores** | Leituras manuais que diferem do sensor acima da tolerância (D-22), com os dois valores | "Ver ficha" |
| **Escala Diária** | Visitas de hoje, por hora, com o colaborador, o estado e "Anomalia" quando foi reportada | — |
| **Últimos Pedidos Recebidos** | Os 5 pedidos mais recentes | — |
| **Alertas de Stock Crítico** | Artigos com stock baixo ou sem stock | "Ver todos no inventário" |

## Limiares (modal "Configurar limiares")

Guardados em `settings/alert_thresholds` (D-11), usados pelo dashboard, pela App Cliente, pela App Guimágua e pelo simulador.

| Parâmetro | Omissão | Intervalo aceite |
|---|---|---|
| pH mín. / máx. | 7,2 / 7,6 | 6,8 a 8,2 |
| Cloro livre mín. / máx. (ppm) | 1,0 / 2,0 | 0,5 a 3,0 |
| Temperatura mín. / máx. (°C) | 22 / 30 | 0 a 45 |

O mínimo tem de ser menor que o máximo.

**Tolerâncias do sensor** (diferença a partir da qual uma leitura manual é suspeita, D-22):

| Parâmetro | Omissão | Máximo |
|---|---|---|
| pH | 0,3 | 1,0 |
| Cloro livre (ppm) | 0,5 | 1,0 |
| Temperatura (°C) | 2,0 | 5,0 |
| Salinidade (g/L) | 0,5 | 2,0 |

## Dados

| Leitura | Consulta | Notas |
|---|---|---|
| Clientes ativos | `getCountFromServer(clients where is_active == true)` | 1 leitura |
| Pedidos em aberto | `getCountFromServer(tickets where status in [pending, in_analysis])` | 1 leitura |
| Últimos pedidos | `tickets orderBy created_at desc limit 5` | |
| Visitas de hoje | `appointments where date in [hoje] orderBy date limit 50` | Dia de Lisboa |
| Equipa | `users where role in [technician, commercial]` | Para os nomes |
| Stock | `consumables where is_active == true limit 200` | Estado calculado no browser |
| Leituras | `pool_readings orderBy timestamp desc limit 100` | Última por piscina; comparação com o sensor (até 10) |
| Telemetria | `onSnapshot(pool_telemetry limit 200)` | Tempo real; uma leitura por documento alterado |
| Limiares | `get settings/alert_thresholds` | |

Escreve só `settings/alert_thresholds` (`setDoc` com `merge`, `updated_at` do servidor).

## Ficheiros

`pages/DashboardPage.jsx`; `hooks/useDashboard.js` (instantâneo), `hooks/usePoolTelemetry.js` (subscrição); `components/` (um por bloco e `ThresholdsModal`); `utils/thresholds.js` (omissões, intervalos, validação), `utils/telemetry.js` (idade, tendência), `utils/labels.js`.

## Limitações

- Os indicadores e os alertas das leituras são lidos uma vez ao abrir; só a telemetria é em tempo real.
- Os "alertas" são calculados ao abrir o dashboard; não são guardados nem enviados a ninguém (RF-GLB01 por fazer).
