# Serviços & Intervenções (catálogo)

**Rota:** `/services` · **Grupo:** B · **Pasta:** `src/features/services-catalog/` (página `ServicesPage.jsx`) · **Serviço:** `servicesCatalogService.js` · **Requisitos:** RF-WEB03 · US05 · **Decisões:** D-07, D-10, D-20, D-23 · **PR:** #10, #14 · **Protótipos:** [`prototipos/services-catalog/`](prototipos/services-catalog/)

Os tipos de serviço que se podem marcar na agenda: duração, preço, checklist e produtos previstos.

## Ecrã

| Bloco | Conteúdo |
|---|---|
| Estado do catálogo | Serviços ativos, inativos ("ocultos nos agendamentos") e a percentagem ativa; clicar filtra |
| Alertas de stock | Serviços cujos produtos previstos não chegam para uma intervenção ("Sem stock para 1 intervenção"), com "Filtrar a lista por estes serviços" |
| Lista | Nome, tipo, duração, preço com IVA, número de passos da checklist, produtos previstos com o estado do stock (ponto colorido) e a cobertura (quantas intervenções o stock permite) |
| Ações | "Novo serviço", "Editar", ativar/desativar, exportar CSV |

## Formulário

| Campo | Regra |
|---|---|
| Nome do serviço | Obrigatório |
| Tipo de serviço | Manutenção (`maintenance`), Reparação (`repair`), Vistoria comercial (`commercial_survey`) |
| Duração padrão (minutos) | Inteiro maior que zero; a agenda usa-a para o fim da visita e as sobreposições (no máximo 480 minutos por visita) |
| Preço base com IVA (€) | Obrigatório, ≥ 0; gravado na visita ao marcar (`service_price`, D-23) |
| Descrição | Opcional |
| Checklist | Passos de texto, que se acrescentam, removem e **reordenam** (botões para subir e descer); a App Guimágua mostra-os ao técnico |
| Produtos previstos | Artigos ativos do inventário com a quantidade por intervenção; servem para reservar o stock projetado ao marcar (D-10) |

Desativar um serviço tira-o da marcação; as visitas já marcadas mantêm o nome e o preço gravados.

## Dados

| Operação | Consulta ou escrita |
|---|---|
| Serviços | `services` (todos, lista pequena) |
| Produtos | `consumables orderBy name limit 50` (seletor, com "Mais") e por id em blocos de 30 |
| Criar, editar | `addDoc` / `updateDoc` em `services` com `created_at` / `updated_at` do servidor |

## Ficheiros

- `pages/ServicesPage.jsx`; `components/`: `ServicesTable`, `ServiceFormModal`, `ChecklistEditor`, `BaseConsumablesEditor`, `ServiceStatusCard`, `StockAlertsCard`, `StockDot`, `FormField`.
- `utils/`: `serviceForm.js` (validação e conversão), `stock.js` (cobertura), `catalogCsv.js`, `format.js`, `labels.js`.

## Limitações

- O preço é um só por serviço; não há tabela de preços por volume da piscina.
- Mudar o preço não muda as visitas já marcadas (de propósito, D-23).
