# Agenda

**Rota:** `/agenda` · **Grupo:** A · **Pasta:** `src/features/agenda/` · **Serviço:** `agendaService.js` · **Requisitos:** RF-WEB04 · US06 · **Decisões:** D-07, D-10, D-20, D-23 · **PR:** #37, #48, #49, #50, #53, #54, #88, #107 · **Protótipos:** [`prototipos/agenda/`](prototipos/agenda/)

Marcação das manutenções, reparações, diagnósticos e vistorias comerciais, com bloqueio de sobreposições e aviso de rutura de stock.

## Vistas

| Vista | URL | Conteúdo |
|---|---|---|
| **Dia** ("Planeamento Diário de Intervenções") | `?view=day&date=AAAA-MM-DD` | Linha do tempo das 08:00 às 19:00 com uma coluna por colaborador; contadores do dia; painel "Intervenção em curso"; "Imprimir escala" |
| **Semana** ("Planeamento Semanal") | `?view=week&week=AAAA-MM-DD` (segunda-feira) | Grelha de 7 dias por colaborador, filtros por técnico e serviço |
| **Mês** ("Planeamento Mensal") | `?view=month&month=AAAA-MM` | Grelha do mês com a legenda dos estados (Agendado, Em curso, Concluído, Cancelado), filtros por estado, especialidade, técnico e serviço |

A vista do dia está subscrita em tempo real (`onSnapshot`): um check-in ou um fecho feitos na App Guimágua aparecem sem recarregar. A semana e o mês são lidos uma vez.

## Detalhe de uma visita

Cliente, piscina, morada, serviço, colaborador, horário, estado, hora do check-in, checklist, notas, a última leitura da piscina e o pedido de origem (quando veio de um pedido). Ações enquanto está agendada: **Reagendar** e **Cancelar agendamento** (com confirmação).

## Marcar ("Novo agendamento de serviço")

| Campo | Regra |
|---|---|
| Cliente | Pesquisa por início do nome (sem acentos) ou, se o termo tiver `@`, pelo email; até 10 clientes ativos |
| Piscina | Uma das piscinas ativas do cliente |
| Tipo de serviço | Um serviço ativo do catálogo, com duração definida |
| Data prevista e hora de início | Posterior ao momento atual; o serviço tem de acabar até às 19:00 (hora de Lisboa) |
| Técnico ou comercial responsável | A lista sugere comerciais nas vistorias e técnicos nos outros serviços; "Mostrar todos os colaboradores" alarga a lista; os ocupados nesse horário aparecem marcados |
| Notas | Até 500 caracteres |

**Bloqueios e avisos:**

- **Conflito de escala:** "Este colaborador já tem um serviço neste horário." Bloqueia. Ocupam o colaborador todas as visitas que não estão canceladas; a duração vem do serviço (60 minutos se faltar, no máximo 480).
- **Rutura de stock:** a lista dos produtos previstos mostra o stock projetado de cada um. Se algum não chegar, o botão passa a "Agendar com alerta de stock". Não bloqueia (D-10).
- **A partir de um pedido** (`?ticket=<id>`): o cliente e a piscina vêm do pedido; numa reparação paga, as peças do orçamento aparecem como referência (não reservam stock).

**Ao gravar** (uma transação):

- cria `appointments/{id}` com `status: scheduled`, `date`, `end_date`, `client_id`, `pool_id`, `service_id`, `tech_id`, as notas, os dados para o relatório (`service_name`, `service_price`, `tech_name`, D-23) e os campos que a App Guimágua preenche a vazio (`checkin_timestamp`, `checklist_results`, `anomaly_reported`, `photo_paths`, `report_pdf_path`);
- desconta o stock projetado de cada produto previsto (`increment(-quantidade)`, D-10);
- se veio de um pedido, grava `appointment_id` no pedido e passa-o de pendente a triagem. Se for a reparação de uma avaria paga, responde ao pedido com a data e passa-o a `repair_scheduled` (D-20).

**Reagendar** muda a data, a hora e o colaborador (transação que confirma que a visita continua agendada). **Cancelar** passa a `cancelled` e devolve o stock projetado.

## Dados

| Operação | Consulta |
|---|---|
| Dia (tempo real) | `appointments where date in [dia] orderBy date` (`onSnapshot`) |
| Semana, mês, sobreposições | `appointments where date in [intervalo] orderBy date limit 500` |
| Colaboradores | `users where role in [technician, commercial]` |
| Serviços | `services` (todos, filtrados no browser) |
| Clientes | `clients where name_lower >= termo orderBy name_lower limit 10` (ou por `email`) |
| Piscinas, clientes, produtos | Por id, em blocos de 30 |
| Última leitura | `pool_readings where pool_id orderBy timestamp desc limit 1` |

## Ficheiros

- `pages/AgendaPage.jsx`: vistas, formulário, detalhe, impressão.
- `hooks/`: `useAppointments` (dia), `useWeekAppointments`, `useMonthAppointments`, `useAppointmentActions` (marcar, reagendar, cancelar), `useAppointmentDetail`, `useClientSearch`, `useSchedulingContext`, `useSchedulingReferences`, `useTicketScheduling`.
- `utils/`: `schedule.js` (horário e sobreposições), `stock.js` (produtos previstos e risco), `appointmentForm.js` (validação), `repairParts.js`, `timeline.js`, `week.js`, `month.js`, `viewParams.js`, `status.js`, `labels.js`.

## Limitações

- A sobreposição é verificada no browser antes da transação; duas marcações gravadas ao mesmo tempo para o mesmo colaborador não são bloqueadas pelo Firestore.
- O comentário de `searchAgendaClients` diz que as fichas criadas pela App Cliente não têm `name_lower`; já não é verdade, porque a App Cliente grava-o ao criar e ao editar a ficha.
- Não há marcação recorrente (por exemplo, manutenção semanal): cada visita marca-se à parte.
- O cliente não marca visitas: pede pela App e o backoffice marca (US06, fora de âmbito).
