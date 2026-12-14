# Backoffice Web: módulos

O backoffice é a aplicação de gestão da Guimágua, usada só pela conta `admin`. Está publicado em https://guimagua-app.web.app (D-26). A arquitetura está em [`../02-arquitetura/backoffice.md`](../02-arquitetura/backoffice.md); aqui descreve-se **o que cada módulo faz**, com as regras, os dados e as limitações.

## Módulos

| Menu | Rota | Grupo | Documento | Requisitos | Protótipos |
|---|---|---|---|---|---|
| (entrada) | `/auth` | — | [`autenticacao.md`](autenticacao.md) | RNF-GLB01 | [`prototipos/auth/`](prototipos/auth/) |
| Dashboard | `/dashboard` | A | [`dashboard.md`](dashboard.md) | RF-WEB05 | [`prototipos/dashboard/`](prototipos/dashboard/) |
| Pedidos & Orçamentos | `/tickets` | A | [`pedidos.md`](pedidos.md) | RF-WEB06, RF-TEC04 | [`prototipos/tickets/`](prototipos/tickets/) |
| Agenda | `/agenda` | A | [`agenda.md`](agenda.md) | RF-WEB04 | [`prototipos/agenda/`](prototipos/agenda/) |
| Clientes & Piscinas | `/clients` | B | [`clientes.md`](clientes.md) | RF-WEB01 | [`prototipos/clients/`](prototipos/clients/) |
| Equipa & Técnicos | `/team` | B | [`equipa.md`](equipa.md) | RF-WEB02 | [`prototipos/team/`](prototipos/team/) |
| Serviços & Intervenções | `/services` | B | [`servicos.md`](servicos.md) | RF-WEB03 | [`prototipos/services-catalog/`](prototipos/services-catalog/) |
| Inventário & Stock | `/inventory` | B | [`inventario.md`](inventario.md) | RF-WEB03 | [`prototipos/inventory/`](prototipos/inventory/) |
| Relatórios & Histórico | `/reports` | A | [`relatorios.md`](relatorios.md) | RF-WEB07, RF-WEB08 | — (sem protótipo) |

Os protótipos são capturas do Figma da 1.ª fase (`prototipos/<modulo>/`, com o nome da pasta do código). As primeiras versões estão em [`prototipos/00-iniciais/`](prototipos/00-iniciais/). Os cards de onde vieram, com as especificações originais, estão em [`../_arquivo/trello/04-backoffice-web/`](../_arquivo/trello/04-backoffice-web/README.md). O sistema atual afasta-se deles onde uma decisão o disse (ver [`../_arquivo/README.md`](../_arquivo/README.md)).

## Como os módulos se ligam

```mermaid
flowchart LR
    D[Dashboard] -->|Agendar visita| AG[Agenda]
    D -->|Ver ficha| C[Clientes]
    D -->|Ver todos| I[Inventário]
    T[Pedidos] -->|Marcar visita / reparação<br/>?view=day&ticket=id| AG
    T -->|Ver na agenda<br/>?view=day&date=| AG
    C -->|?client=id| C
    S[Serviços] -->|duração, preço, produtos previstos| AG
    I -->|stock projetado| AG
    AG -->|visitas| R[Relatórios]
    E[Equipa] -->|técnicos e comerciais| AG
```

Ligações por URL que se podem guardar ou partilhar:

| URL | Abre |
|---|---|
| `/clients?client=<id>` | A ficha do cliente |
| `/tickets?ticket=<id>` | O detalhe do pedido |
| `/agenda?view=day\|week\|month&date=AAAA-MM-DD` (ou `week=`, `month=AAAA-MM`) | A vista e o dia pedidos |
| `/agenda?view=day&ticket=<id>` | A agenda com o formulário de marcação a partir do pedido |
| `/reports?tab=interventions\|routes\|stock` | O separador dos Relatórios |

## Elementos comuns

| Elemento | Onde | Comportamento |
|---|---|---|
| Menu lateral | `src/layout/Sidebar.jsx` | Os 8 módulos de `src/constants/modules.js`, com o atual destacado |
| Cabeçalho | `src/layout/Header.jsx` | Nome do admin e "Terminar sessão" (com confirmação) |
| Contadores que filtram | Clientes, Equipa, Inventário, Pedidos | Clicar num total aplica o filtro correspondente (PR #25) |
| Mensagens | `Notice`, `ErrorAlert` | Sucesso a verde, erro a vermelho, em PT-PT; os formulários mantêm os dados quando a gravação falha (RNF-GLB03) |
| Confirmação | `ConfirmDialog` | Antes de inativar, reativar, cancelar uma visita ou mudar o estado de um pedido (Agenda, Clientes, Equipa, Inventário, Pedidos) |
| Janelas | `Modal` | Formulários de criação e edição; `Esc` e o botão "Cancelar" fecham sem gravar |
| Carregamento | `LoadingSpinner` | Enquanto há leituras em curso |
| Estados | `StatusBadge` | Etiquetas coloridas com o rótulo PT-PT |
| Exportação CSV | Serviços, Pedidos, Relatórios | Separador `;`. Pedidos e Relatórios em UTF-8 com BOM (abre bem no Excel). Serviços e Relatórios protegem contra fórmulas (valor começado por `=`, `+`, `-` ou `@` leva um `'` à frente); os Pedidos não |
| Impressão | Agenda (dia), Pedidos (orçamento), Relatórios (intervenção) | Janela própria e `window.print()`: "Guardar como PDF" no browser (D-24) |

## Regras transversais

- Validações dos campos: [`../03-dados/validacoes.md`](../03-dados/validacoes.md).
- Leituras, paginação e custos: [`../03-dados/quotas-custos.md`](../03-dados/quotas-custos.md); índices: [`../03-dados/indices.md`](../03-dados/indices.md).
- Datas e horas sempre na hora de Lisboa; valores monetários com IVA incluído (D-20).
- Nada se apaga: tudo tem `is_active` (ver [`../02-arquitetura/estados.md`](../02-arquitetura/estados.md#ativo--inativo-soft-delete)).
