# Quotas e custos

O projeto está no plano **Blaze** (pagamento por utilização) desde 24/11/2026, em período de teste, só por causa do Storage (D-14). A regra mantém-se: **todo o uso tem de caber na utilização gratuita**, com uma única exceção, as imagens geradas por IA na vistoria comercial (D-21). Não se usam Cloud Functions.

Os valores abaixo são os publicados pela Google em dezembro de 2026; confirmar na página de preços do Firebase antes de os citar num relatório.

## Utilização gratuita por serviço

| Serviço | Utilização gratuita | Uso neste projeto |
|---|---|---|
| Cloud Firestore | 50 000 leituras, 20 000 escritas e 20 000 eliminações por dia; 1 GiB guardado | Todos os dados |
| Firebase Authentication | Email e palavra-passe sem custo para o volume previsto | Contas da equipa e dos clientes |
| Cloud Storage for Firebase | Nível gratuito do bucket por omissão (alguns GB guardados e transferências mensais; ver a consola) | Fotografias e assinaturas |
| Firebase Hosting | 10 GB guardados e 360 MB transferidos por dia | Backoffice (D-26) |
| Firebase AI Logic (Gemini Developer API) | **Pago por imagem** (cerca de 0,07 $ por imagem de 1K) | Simulação da vistoria, até 5 por vistoria, orçamento de 50 € (D-21) |

## Escritas

| Origem | Volume | Notas |
|---|---|---|
| Simulador (D-22) | 288 escritas por piscina por dia, com um envio a cada 5 minutos | O simulador **alarga o intervalo sozinho** para não passar de 15 000 escritas por dia (variável `MAX_WRITES_PER_DAY`): com mais de 52 piscinas, o envio deixa de ser de 5 em 5 minutos. O mínimo configurável é 30 segundos (demonstrações) |
| Fecho de uma intervenção | 2 + 2 por produto gasto | Visita, leitura, e por produto: artigo e movimento de stock, num só batch |
| Marcar ou cancelar uma visita | 1 + 1 por produto previsto (+1 com pedido de origem) | Numa transação |
| Restantes | Poucas por ação | Fichas, pedidos, catálogo, inventário |

## Leituras

Cada documento devolvido conta uma leitura; uma consulta sem resultados conta uma. Cada `get()` nas regras de segurança conta também uma leitura. Estratégias usadas para ficar dentro da quota (RNF-WEB02, D-05):

| Estratégia | Onde |
|---|---|
| **Paginação por cursor** (`limit` + `startAfter`) | Clientes (20), pedidos (20), inventário (25), consumíveis no editor de serviço (50), relatórios (7), histórico de visitas da App Cliente (20) |
| **Listas pequenas carregadas uma vez** e filtradas no cliente | Serviços, equipa, limiares |
| **Contagens no servidor** (`getCountFromServer`, 1 leitura por cada 1000 documentos contados) | Indicadores da lista de clientes, da fila de pedidos, do inventário e dos relatórios |
| **Leituras por id em blocos de 30** (`in` com `documentId()`) | Nomes de clientes, piscinas e serviços nas listas |
| **Dados copiados para o documento** | `service_name`, `service_price`, `tech_name`, `consumables_used[].name/unit/unit_price`, `stock_movements.consumable_name` (D-23) |
| **Limites nas consultas** | Dashboard: telemetria até 200 piscinas, 100 leituras recentes, 50 visitas do dia, 5 pedidos recentes, 200 consumíveis |
| **Cache offline** | As apps Android usam a cache persistente do Firestore: reabrir um ecrã já visto lê da cache |

**Subscrições em tempo real.** Cada alteração a um documento subscrito conta uma leitura por cliente ligado. Os casos com mais peso:
- o cartão "Sensores em tempo real" do dashboard subscreve `pool_telemetry`: cada envio do simulador conta uma leitura **por dashboard aberto** (com 20 piscinas e envios de 5 em 5 minutos, cerca de 5 760 leituras por dia por dashboard aberto todo o dia);
- a App Cliente subscreve o documento de telemetria da piscina que está a ver;
- a App Guimágua subscreve a agenda do dia do colaborador e a visita aberta.

Todas as subscrições são canceladas ao sair do ecrã (regra do `AGENTS.md`).

## Estimativa para a demonstração

Com 20 piscinas, 3 colaboradores, cerca de 10 visitas por dia e um dashboard aberto durante o dia de trabalho:

| Item | Por dia |
|---|---|
| Escritas do simulador | 5 760 |
| Leituras do dashboard (telemetria) | ~2 600 (11 horas) |
| Restante uso das três aplicações | Algumas centenas a poucos milhares |
| **Total** | Bem abaixo de 50 000 leituras e 20 000 escritas |

## Como acompanhar

- Consola do Firebase → Firestore → **Utilização**: leituras, escritas e eliminações por dia.
- Consola da Google Cloud → **Faturação**: orçamento e alertas (obrigatórios para o AI Logic, D-21).
- O período de teste do Blaze acaba por volta de 22/02/2027 (70 dias a partir de 14/12/2026). Se a apresentação for depois dessa data, passar a conta de faturação a paga antes, ou o Storage e o AI Logic deixam de funcionar (P-04).
