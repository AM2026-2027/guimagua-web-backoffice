# Pedidos & Orçamentos

**Rota:** `/tickets` (`?ticket=<id>` abre o detalhe) · **Grupo:** A · **Pasta:** `src/features/tickets/` · **Serviços:** `ticketsService.js`, `ticketPhotosService.js` · **Requisitos:** RF-WEB06, RF-TEC04, RF-CLI02 · US07 · **Decisões:** D-07, D-09, D-20 · **PR:** #58, #78, #88, #106 · **Protótipos:** [`prototipos/tickets/`](prototipos/tickets/)

Triagem dos pedidos que chegam da App Cliente, da App Guimágua (avarias reportadas no terreno) ou por telefone, e todo o fluxo das avarias até à reparação (D-20).

## Fila (`TicketsQueueView`)

| Elemento | Comportamento |
|---|---|
| Indicadores | Mais antigo na fila, Orçamentos pendentes, Assistência e manutenção, Pedidos críticos; resumo com o total em aberto, os críticos e o tempo médio de resposta (dos últimos 20 respondidos) |
| Filtros | Categoria (Orçamento, Assistência técnica, Manutenção) e SLA |
| Ordem | Do mais antigo para o mais recente (`created_at` ascendente), 20 por página, com "Mais" |
| Cartão | Cliente, piscina, categoria, prioridade (Baixa, Normal, Alta), descrição, idade e cor do SLA |
| "Novo pedido" | Formulário para pedidos recebidos por telefone ou presencialmente |
| "Exportar pedidos carregados (CSV)" | Os pedidos já carregados na fila |

**SLA (24 horas desde `created_at`, `utils/sla.js`):**

| Nível | Tempo que falta |
|---|---|
| Crítico | 6 horas ou menos (ou já passou) |
| Atenção | Entre 6 e 18 horas |
| Regular | Mais de 18 horas |

## Novo pedido (`TicketFormModal`)

Cliente (lista dos ativos, 20 de cada vez), piscina desse cliente, categoria e descrição (10 a 1000 caracteres). Criado com `status: pending` e `priority: normal`. Uma avaria criada aqui entra no fluxo da D-20 com `quote_status: awaiting_diagnosis`.

## Detalhe (`TicketDetailView`)

| Bloco | Conteúdo |
|---|---|
| Cabeçalho e progresso | Categoria, estado, prioridade, SLA; barra de progresso do pedido |
| Cliente | Ficha (contactos, número, NIF) e número de piscinas ativas |
| Piscina | Tipo, volume, tratamento, equipamentos; última leitura |
| Equipamento | Equipamento indicado pelo cliente (avarias) |
| Avarias | Avarias agrupadas no pedido, cada uma com descrição, prioridade e fotografias (D-20) |
| Fotografias | Lidas do Storage com `getDownloadURL` |
| Visitas | Histórico das visitas concluídas da piscina, 5 de cada vez |
| Visita marcada | A visita ligada ao pedido (`appointment_id`), com "Ver na agenda" |
| **Resposta** | Mensagem ao cliente (obrigatória para responder); "Abrir email", "Ligar ao cliente"; o envio é manual, a resposta fica registada no pedido |
| **Diagnóstico e orçamento** | Só nas avarias (ver abaixo) |

**Estados:** `pending` (Pendente de triagem) → `in_analysis` (Em triagem) → `responded` (Respondido). Só se responde a um pedido em triagem. Marcar uma visita a partir de um pedido pendente passa-o a triagem. Cada mudança é uma transação que confirma o estado anterior.

## Fluxo das avarias (D-20)

| Passo | `quote_status` | Onde | Ação no backoffice |
|---|---|---|---|
| 1 | `awaiting_diagnosis` (À espera de diagnóstico) | AC, AG ou BO | "Marcar visita de diagnóstico" → Agenda com o pedido |
| 2 | `not_confirmed` (Avaria não confirmada) | AG | — (pedido respondido pela App Guimágua) |
| 3 | `awaiting_supplier_prices` (À espera de preços do fornecedor) | AG | Formulário de preços: preço unitário com IVA de cada artigo sem preço e previsão de entrega |
| 4 | `ready` (Orçamento pronto) | AG ou BO | Imprimir o orçamento; "Abrir email do cliente"; "Registar envio ao cliente" |
| 5 | `sent_to_client` (Enviado ao cliente) | BO | "Cliente aceitou" ou "Cliente recusou" |
| 6 | `accepted` (Aceite) / `rejected` (Recusado: pedido respondido) | BO | "Registar pagamento" (pagamento antecipado recebido fora das apps) |
| 7 | `paid` (Pago) | BO | "Marcar reparação" → Agenda; as peças do orçamento aparecem no formulário |
| 8 | `repair_scheduled` (Reparação marcada) | BO, ao gravar a marcação | Pedido respondido com a data e a hora da reparação |

Linhas do orçamento (`quote_items`): Peça, Serviço, Mão de obra e Preço do fornecedor (artigo sem preço). Os totais incluem IVA. O cliente não vê as linhas enquanto o orçamento está em preparação (D-20); depois da reparação vê-as no relatório (D-23).

## Dados

| Operação | Consulta ou escrita |
|---|---|
| Fila | `tickets where status in [pending, in_analysis]` (+ `category`, + intervalo de `created_at` para o SLA) `orderBy created_at asc limit 20` |
| Contadores | `getCountFromServer` com os mesmos filtros |
| Tempo médio de resposta | `tickets where status == responded orderBy responded_at desc limit 20` |
| Nomes | `clients`, `pools` por id, em blocos de 30 |
| Detalhe | `tickets/{id}`, `clients/{id}`, `pools/{id}`, última `pool_readings` da piscina, contagem das piscinas ativas, `appointments where pool_id, status == completed orderBy date desc limit 5` |
| Criar | `addDoc(tickets)` com `created_at` e `updated_at` do servidor |
| Responder, triar | `runTransaction`: confirma o estado e atualiza `status`, `response_message`, `responded_at` |
| Preços do fornecedor | `runTransaction`: completa os preços em `quote_items`, grava `delivery_estimate` e passa a `ready` (recusa se faltar algum preço) |
| Etapas do orçamento | `runTransaction`: `quote_sent_at`, `quote_decided_at`, `paid_at` e o `quote_status` seguinte |

Índices: [`../03-dados/indices.md`](../03-dados/indices.md) (`tickets` por `status` e `created_at`, por `category`, `status` e `created_at`, por `status` e `responded_at`).

## Ficheiros

- `pages/`: `TicketsPage` (fila ou detalhe pelo `?ticket=`), `TicketsQueueView`, `TicketDetailView`, `TicketQuoteSection`.
- `hooks/`: `useTickets` (fila e contadores), `useTicketDetail`.
- `utils/`: `sla.js`, `quote.js` (etapas, rótulos, totais), `quotePrint.js` (impressão do orçamento), `anomalies.js`, `ticketValidation.js`, `csv.js`, `labels.js`, `sort.js`, `ticketDetail.js` (ligações à agenda).

## Limitações

- A resposta ao cliente e o orçamento são enviados à mão (email, telefone, WhatsApp); o backoffice só regista.
- A aceitação e o pagamento são registados pelo admin; o cliente não aprova na App.
- **P-05 (por publicar):** as regras atuais ainda deixam o comercial ler e alterar todos os pedidos; a cópia nova tira-lhe esse acesso.
