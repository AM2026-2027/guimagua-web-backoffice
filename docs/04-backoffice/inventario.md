# Inventário & Stock

**Rota:** `/inventory` · **Grupo:** B · **Pasta:** `src/features/inventory/` · **Serviço:** `inventoryService.js` · **Requisitos:** RF-WEB03 · US03, US09 · **Decisões:** D-10, D-20, D-23 · **PR:** #24, #25 · **Protótipos:** [`prototipos/inventory/`](prototipos/inventory/)

Os artigos (químicos, peças, equipamentos, acessórios) e o seu stock.

## Três números de stock (D-10)

| Número | O que é | Quem o mexe |
|---|---|---|
| **Físico** (`stock_quantity`) | O que está no armazém | Inventário (criar, ajustar), App Guimágua (fecho da intervenção) |
| **Comprometido** | Soma das quantidades previstas dos serviços de todas as visitas agendadas ou em curso | Calculado no browser, não é guardado |
| **Projetado** | Físico − comprometido | No ecrã: calculado. No Firestore (`projected_stock`): mantido pela agenda (reserva e devolve), pelo fecho e pelos ajustes, com `increment` |

**Estado do artigo** (pelo projetado): Inativo; Sem stock (≤ 0); Stock baixo (≤ `min_stock`); Em stock.

## Ecrã

| Elemento | Comportamento |
|---|---|
| Totais do inventário | Artigos ativos em catálogo, Artigos em stock conforme, Artigos comprometidos com visitas, Alertas (stock baixo ou sem stock); clicar filtra os artigos carregados |
| Lista | SKU, nome, categoria, unidade, fornecedor, preço com IVA, mínimo, físico, comprometido, projetado e estado; 25 por página, ordenada pelo nome |
| Pesquisa | Nome, SKU (ex.: QUI-0001), fornecedor ou descrição, nos artigos carregados; um SKU exato é procurado também no Firestore |
| "Ver artigos inativos" | Mostra também os artigos inativos (US03) |
| Ações | "Novo artigo", "Editar", "Ajustar stock", "Inativar"/"Reativar" (com confirmação) |

## Formulário do artigo

| Campo | Regra |
|---|---|
| Nome do artigo | Pelo menos 3 caracteres |
| Categoria | Químicos e tratamento (QUI), Filtração (FIL), Equipamentos (EQP), Peças (PEC), Acessórios de limpeza (LIM), Outro (OUT) |
| SKU | Automático: prefixo da categoria e número sequencial (`settings/counters.last_sku_<categoria>`), atribuído na mesma transação |
| Unidade | Uma das unidades do [`modelo-dados.md`](../modelo-dados.md) |
| Fornecedor, Descrição técnica e instruções | Obrigatórios |
| Preço unitário (€) | ≥ 0, com IVA (D-20); gravado em cada fecho (D-23) |
| Stock mínimo, stock inicial | Inteiros ≥ 0; o stock inicial cria o primeiro movimento |

## Ajustar o stock

Entrada (+) ou Saída (−), quantidade e **motivo** obrigatório (ex.: "fatura do fornecedor n.º 123", "material danificado"). Uma saída que deixasse o físico negativo é recusada ("Negativo (bloqueado)"). O ajuste é uma transação que muda o físico e o projetado e grava um movimento em `stock_movements` (tipo `in`/`out`, origem `manual_adjustment`, motivo). O stock inicial grava um movimento com a origem `initial_stock`; o fecho da intervenção grava os seus. Os movimentos veem-se em [Relatórios › Movimentos de stock](relatorios.md).

## Dados

| Operação | Consulta ou escrita |
|---|---|
| Lista | `consumables orderBy name limit 25` (+ `startAfter`) |
| Pesquisa por SKU | `consumables where sku == limit 5` |
| Totais | `getCountFromServer(consumables where is_active == true)` |
| Comprometido | `appointments where status in [scheduled, in_progress]` e `services` (todos) |
| Criar | `runTransaction`: contador do SKU, `consumables/{novo}` com `projected_stock = stock_quantity`, movimento inicial |
| Ajustar | `runTransaction`: `stock_quantity` e `projected_stock` com `increment`, `stock_movements/{novo}` |
| Editar, inativar | `updateDoc` |

## Ficheiros

`pages/InventoryPage.jsx`; `components/`: `InventoryTable`, `InventoryToolbar`, `InventoryStats`, `ConsumableFormModal`, `StockAdjustDialog`; `utils/`: `stock.js` (comprometido, projetado, estado), `consumableValidation.js`, `consumableForm.js`, `labels.js`, `errors.js`.

## Limitações

- O comprometido lê todas as visitas agendadas ou em curso de uma vez; com muitas visitas futuras, a leitura cresce.
- Não há stock por viatura nem por armazém.
- Não há encomendas a fornecedores; as entradas são ajustes.
