# Arquivo: material do Trello e da 1.ª entrega

Esta pasta guarda a documentação **tal como foi exportada do quadro Trello "Projeto Guimágua" a 24/11/2026**, antes de existir código. Fica como **registo histórico** e como fonte dos protótipos Figma (PNG). **Não é a especificação em vigor.**

## O que prevalece

1. `AGENTS.md` de cada repositório;
2. [`../decisoes.md`](../decisoes.md);
3. [`../modelo-dados.md`](../modelo-dados.md) e os documentos de [`../03-dados/`](../03-dados/README.md);
4. a restante documentação nova de `docs/` (índice em [`../README.md`](../README.md));
5. só depois, o material deste arquivo.

Quando um card daqui contradiz um destes documentos, o card está desatualizado. Os desvios mais comuns:

| No arquivo (Trello) | Em vigor | Decisão |
|---|---|---|
| Google Drive com Service Account para fotos e PDF | Firebase Storage, caminhos guardados no Firestore | D-09 |
| Roles em Custom Claims | Campo `users/{uid}.role` | D-08, D-18 |
| Notificações push (FCM) | Notificações locais nas apps | D-17 |
| Coleções `agenda_events`, `services_catalog`, `inventory`, piscina dentro de `clients` | `appointments`, `services`, `consumables`, `pools` | D-02 |
| Nomes de coleções e campos em português (`clientes`, `piscinas`…) | Inglês `snake_case` | D-02, D-07 |
| Contas da equipa criadas na consola do Firebase | Módulo `team` do backoffice, com instância secundária do Auth | D-08, D-16 |
| Compras e checkout na App Cliente | Fora de âmbito | D-19 |
| Relatório PDF gerado no backoffice e guardado no Drive | Backoffice imprime (`window.print`); a App Cliente gera o PDF no telemóvel | D-24 |
| Portal web do cliente | Abandonado (`trello/_fora-de-ambito/`) | D-01 |

## Organização

| Pasta | Conteúdo original |
|---|---|
| [trello/00-projeto](trello/00-projeto/README.md) | Convenções da equipa no Trello, template de prompt e gestão de impedimentos |
| [trello/01-requisitos](trello/01-requisitos/README.md) | Lista de requisitos, user stories do MVP, especificação formal e matriz de rastreabilidade da 1.ª fase |
| [trello/02-arquitetura-e-dados](trello/02-arquitetura-e-dados/README.md) | C4, modelo de dados em português, dicionário de dados, diagramas UML (sequência, estados, classes) |
| [trello/03-design-system](trello/03-design-system/README.md) | Cores, tipografia, componentes base e layout global (Figma) |
| [trello/04-backoffice-web](trello/04-backoffice-web/README.md) | Protótipos e specs `implementacao/` dos módulos do backoffice |
| [trello/05-app-cliente](trello/05-app-cliente/README.md) | Protótipos e specs dos ecrãs da App Cliente |
| [trello/06-app-empresa](trello/06-app-empresa/README.md) | Setup, login/RBAC, câmara/GPS e ecrãs do perfil técnico da App Guimágua |
| [trello/07-infraestrutura](trello/07-infraestrutura/README.md) | Repositórios e setup inicial do Firebase |
| [trello/_fora-de-ambito](trello/_fora-de-ambito/README.md) | Portal web do cliente, abandonado (D-01): **não implementar** |

Notas sobre a origem:
- Cada card deu uma pasta com um `README.md` (descrição, checklists, comentários, links) e os anexos. Os PDF e DOCX foram convertidos para `.md`, com os originais ao lado.
- O export do Trello só traz as últimas 1000 ações (de 20/10/2026 em diante): podem faltar comentários do Sprint 1.
- Os `.puml` foram extraídos dos comentários e corrigidos à mão (o Trello estragou `*` e `+`). Se algum não renderizar, comparar com a imagem do card.
- Quando o mesmo ecrã aparece em vários cards, a versão principal está na pasta do ecrã e as restantes em `outras-versoes/`.

## Mapa card do Trello → pasta do arquivo

| Card | Título | Pasta |
|---|---|---|
| #4 | Lista de requisitos | [trello/01-requisitos/lista-requisitos](trello/01-requisitos/lista-requisitos/README.md) |
| #14 | Escrita das User Stories do MVP | [trello/01-requisitos/user-stories-mvp](trello/01-requisitos/user-stories-mvp/README.md) |
| #15 | Gestão de Impedimentos | [trello/00-projeto/gestao-impedimentos](trello/00-projeto/gestao-impedimentos/README.md) |
| #17 | Diagrama de Sequência: Gestão de Clientes | [trello/02-arquitetura-e-dados/diagramas-sequencia/gestao-clientes](trello/02-arquitetura-e-dados/diagramas-sequencia/gestao-clientes/README.md) |
| #18 | Diagrama de Sequência: Autenticação | [trello/02-arquitetura-e-dados/diagramas-sequencia/autenticacao](trello/02-arquitetura-e-dados/diagramas-sequencia/autenticacao/README.md) |
| #19 | Design System e Layout Base (Figma) | [trello/03-design-system/design-system-layout-base](trello/03-design-system/design-system-layout-base/README.md) |
| #20 | Prototipagem: Clientes e Técnicos (Figma) | [trello/04-backoffice-web/00-prototipos-iniciais/clientes-e-tecnicos](trello/04-backoffice-web/00-prototipos-iniciais/clientes-e-tecnicos/README.md) |
| #23 | Diagrama de Sequência: Agendamento | [trello/02-arquitetura-e-dados/diagramas-sequencia/agendamento](trello/02-arquitetura-e-dados/diagramas-sequencia/agendamento/README.md) |
| #24 | Diagrama de Estados: Ciclo do Serviço | [trello/02-arquitetura-e-dados/diagrama-estados-servico](trello/02-arquitetura-e-dados/diagrama-estados-servico/README.md) |
| #25 | Prototipagem: Serviços e Consumíveis (Figma) | [trello/04-backoffice-web/00-prototipos-iniciais/servicos-e-consumiveis](trello/04-backoffice-web/00-prototipos-iniciais/servicos-e-consumiveis/README.md) |
| #26 | Prototipagem: Dashboard e Calendário (Figma) | [trello/04-backoffice-web/00-prototipos-iniciais/dashboard-e-calendario](trello/04-backoffice-web/00-prototipos-iniciais/dashboard-e-calendario/README.md) |
| #30 | Modelo Relacional Base de Dados | [trello/02-arquitetura-e-dados/modelo-dados](trello/02-arquitetura-e-dados/modelo-dados/README.md) |
| #31 | Diagrama arquitetura C4 | [trello/02-arquitetura-e-dados/arquitetura-c4](trello/02-arquitetura-e-dados/arquitetura-c4/README.md) |
| #32 | Diagrama de Sequência: Catálogo de Consumíveis e Preços | [trello/02-arquitetura-e-dados/diagramas-sequencia/catalogo-consumiveis-precos](trello/02-arquitetura-e-dados/diagramas-sequencia/catalogo-consumiveis-precos/README.md) |
| #33 | Diagrama de Sequência: Registo e Gestão de Técnicos | [trello/02-arquitetura-e-dados/diagramas-sequencia/registo-gestao-tecnicos](trello/02-arquitetura-e-dados/diagramas-sequencia/registo-gestao-tecnicos/README.md) |
| #34 | Diagrama de Sequência: Registo de Intervenção e Leituras pelo Técnico | [trello/02-arquitetura-e-dados/diagramas-sequencia/registo-intervencao-leituras](trello/02-arquitetura-e-dados/diagramas-sequencia/registo-intervencao-leituras/README.md) |
| #35 | Elaborar Matriz de Rastreabilidade de Engenharia de Software | [trello/01-requisitos/matriz-rastreabilidade](trello/01-requisitos/matriz-rastreabilidade/README.md) |
| #36 | Dicionário de Dados e Regras Formais de Validação | [trello/02-arquitetura-e-dados/dicionario-dados](trello/02-arquitetura-e-dados/dicionario-dados/README.md) |
| #46 | Landing Page Institucional e Catálogo Público | [trello/_fora-de-ambito/portal-cliente-web/landing-page-catalogo-publico](trello/_fora-de-ambito/portal-cliente-web/landing-page-catalogo-publico/README.md) |
| #47 | Ecrã de Autenticação e Registo (Login) | [trello/_fora-de-ambito/portal-cliente-web/login-e-registo-cliente](trello/_fora-de-ambito/portal-cliente-web/login-e-registo-cliente/README.md) |
| #48 | Painel do Cliente — "A Minha Piscina" e Telemetria | [trello/_fora-de-ambito/portal-cliente-web/painel-a-minha-piscina](trello/_fora-de-ambito/portal-cliente-web/painel-a-minha-piscina/README.md) |
| #49 | Área de Ações Rápidas, Pedidos de Orçamento e Visitas | [trello/_fora-de-ambito/portal-cliente-web/acoes-rapidas-orcamentos-visitas](trello/_fora-de-ambito/portal-cliente-web/acoes-rapidas-orcamentos-visitas/README.md) |
| #54 | Criação e Configuração do Repositório Git | [trello/07-infraestrutura/repositorio-e-firebase/outras-versoes/card-54-criacao-e-configuracao-do-repositorio-git](trello/07-infraestrutura/repositorio-e-firebase/outras-versoes/card-54-criacao-e-configuracao-do-repositorio-git/README.md) |
| #62 | Ecrã de Autenticação | [trello/04-backoffice-web/autenticacao/login-e-recuperacao/outras-versoes/card-62-ecra-de-autenticacao](trello/04-backoffice-web/autenticacao/login-e-recuperacao/outras-versoes/card-62-ecra-de-autenticacao/README.md) |
| #63 | Ecrã Dashboard | [trello/04-backoffice-web/dashboard/ecra-dashboard](trello/04-backoffice-web/dashboard/ecra-dashboard/README.md) |
| #64 | Ecrã Lista de Clientes | [trello/04-backoffice-web/clientes-e-piscinas/lista-clientes](trello/04-backoffice-web/clientes-e-piscinas/lista-clientes/README.md) |
| #65 | Modal Novo Cliente | [trello/04-backoffice-web/clientes-e-piscinas/modal-novo-cliente](trello/04-backoffice-web/clientes-e-piscinas/modal-novo-cliente/README.md) |
| #66 | Ecrã Ficha do Cliente | [trello/04-backoffice-web/clientes-e-piscinas/ficha-cliente](trello/04-backoffice-web/clientes-e-piscinas/ficha-cliente/README.md) |
| #67 | Ecrã Detalhe da Piscina | [trello/04-backoffice-web/clientes-e-piscinas/detalhe-piscina](trello/04-backoffice-web/clientes-e-piscinas/detalhe-piscina/README.md) |
| #68 | Ecrã Lista de Técnicos | [trello/04-backoffice-web/equipa-tecnicos/lista-tecnicos](trello/04-backoffice-web/equipa-tecnicos/lista-tecnicos/README.md) |
| #69 | Modal Ficha de Técnico | [trello/04-backoffice-web/equipa-tecnicos/modal-ficha-tecnico](trello/04-backoffice-web/equipa-tecnicos/modal-ficha-tecnico/README.md) |
| #70 | Ecrã Lista de Serviços | [trello/04-backoffice-web/servicos/lista-servicos](trello/04-backoffice-web/servicos/lista-servicos/README.md) |
| #71 | Ecrã Editor de Serviço | [trello/04-backoffice-web/servicos/editor-servico](trello/04-backoffice-web/servicos/editor-servico/README.md) |
| #72 | Ecrã Lista de Inventário | [trello/04-backoffice-web/inventario/lista-inventario](trello/04-backoffice-web/inventario/lista-inventario/README.md) |
| #73 | Modal Editor de Artigo | [trello/04-backoffice-web/inventario/modal-editor-artigo](trello/04-backoffice-web/inventario/modal-editor-artigo/README.md) |
| #74 | Ecrã Calendário Geral | [trello/04-backoffice-web/agenda/calendario-geral](trello/04-backoffice-web/agenda/calendario-geral/README.md) |
| #75 | Ecrã Detalhe do Dia | [trello/04-backoffice-web/agenda/detalhe-do-dia](trello/04-backoffice-web/agenda/detalhe-do-dia/README.md) |
| #76 | Modal Novo Agendamento | [trello/04-backoffice-web/agenda/modal-novo-agendamento](trello/04-backoffice-web/agenda/modal-novo-agendamento/README.md) |
| #77 | Ecrã Lista de Tickets | [trello/04-backoffice-web/tickets/lista-tickets](trello/04-backoffice-web/tickets/lista-tickets/README.md) |
| #78 | Ecrã Detalhe do Ticket | [trello/04-backoffice-web/tickets/detalhe-ticket](trello/04-backoffice-web/tickets/detalhe-ticket/README.md) |
| #79 | Landing Page (Página Inicial) | [trello/_fora-de-ambito/portal-cliente-web/landing-page-catalogo-publico/outras-versoes/card-79-landing-page-pagina-inicial](trello/_fora-de-ambito/portal-cliente-web/landing-page-catalogo-publico/outras-versoes/card-79-landing-page-pagina-inicial/README.md) |
| #80 | Ecrã de Login & Registo | [trello/_fora-de-ambito/portal-cliente-web/login-e-registo-cliente/outras-versoes/card-80-ecra-de-login-registo](trello/_fora-de-ambito/portal-cliente-web/login-e-registo-cliente/outras-versoes/card-80-ecra-de-login-registo/README.md) |
| #81 | Autenticação e Recuperação | [trello/04-backoffice-web/autenticacao/login-e-recuperacao](trello/04-backoffice-web/autenticacao/login-e-recuperacao/README.md) |
| #83 | Alerta de Ação Corretiva (Upsell) | [trello/05-app-cliente/alerta-acao-corretiva/outras-versoes/card-83-alerta-de-acao-corretiva-upsell](trello/05-app-cliente/alerta-acao-corretiva/outras-versoes/card-83-alerta-de-acao-corretiva-upsell/README.md) |
| #84 | Seletor de Múltiplas Piscinas | [trello/05-app-cliente/seletor-multiplas-piscinas](trello/05-app-cliente/seletor-multiplas-piscinas/README.md) |
| #85 | Modal de Pedido de Avaria/Orçamento | [trello/05-app-cliente/pedido-avaria-orcamento](trello/05-app-cliente/pedido-avaria-orcamento/README.md) |
| #86 | Modal de Agendamento de Manutenção | [trello/05-app-cliente/agendamento-manutencao](trello/05-app-cliente/agendamento-manutencao/README.md) |
| #87 | Ecrã de Histórico de Intervenções | [trello/05-app-cliente/historico-e-faturacao/outras-versoes/card-87-ecra-de-historico-de-intervencoes](trello/05-app-cliente/historico-e-faturacao/outras-versoes/card-87-ecra-de-historico-de-intervencoes/README.md) |
| #88 | Modal de Checkout/Compra Rápida (fora de âmbito, D-19) | [trello/05-app-cliente/checkout-compra-rapida](trello/05-app-cliente/checkout-compra-rapida/README.md) |
| #89 | Ecrã de Perfil de Cliente | [trello/05-app-cliente/perfil-cliente](trello/05-app-cliente/perfil-cliente/README.md) |
| #93 | Cliente: Registo de Novo Cliente | [trello/05-app-cliente/registo-novo-cliente](trello/05-app-cliente/registo-novo-cliente/README.md) |
| #94 | Cliente: Dashboard "A Minha Piscina" | [trello/05-app-cliente/dashboard-a-minha-piscina](trello/05-app-cliente/dashboard-a-minha-piscina/README.md) |
| #95 | Cliente: Ecrã de Alerta e Ação Corretiva | [trello/05-app-cliente/alerta-acao-corretiva](trello/05-app-cliente/alerta-acao-corretiva/README.md) |
| #96 | Cliente: Formulário de Assistência/Orçamento | [trello/05-app-cliente/pedido-avaria-orcamento/outras-versoes/card-96-cliente-formulario-de-assistencia-orcamento](trello/05-app-cliente/pedido-avaria-orcamento/outras-versoes/card-96-cliente-formulario-de-assistencia-orcamento/README.md) |
| #97 | Cliente: Histórico e Faturação | [trello/05-app-cliente/historico-e-faturacao](trello/05-app-cliente/historico-e-faturacao/README.md) |
| #98 | Técnico: Dashboard do Técnico (Agenda do Dia) | [trello/06-app-empresa/tecnico/agenda-do-dia](trello/06-app-empresa/tecnico/agenda-do-dia/README.md) |
| #99 | Técnico: Ecrã de Execução de Serviço (Check-in) | [trello/06-app-empresa/tecnico/execucao-servico-checkin](trello/06-app-empresa/tecnico/execucao-servico-checkin/README.md) |
| #100 | Técnico: Registo de Consumíveis | [trello/06-app-empresa/tecnico/registo-consumiveis](trello/06-app-empresa/tecnico/registo-consumiveis/README.md) |
| #101 | Técnico: Ecrã de Finalização e Evidências | [trello/06-app-empresa/tecnico/finalizacao-evidencias](trello/06-app-empresa/tecnico/finalizacao-evidencias/README.md) |
| #103 | LABELS | [trello/00-projeto/convencoes-labels](trello/00-projeto/convencoes-labels/README.md) |
| #104 | Setup do Firebase e Regras de Segurança | [trello/07-infraestrutura/repositorio-e-firebase/outras-versoes/card-104-setup-do-firebase-e-regras-de-seguranca](trello/07-infraestrutura/repositorio-e-firebase/outras-versoes/card-104-setup-do-firebase-e-regras-de-seguranca/README.md) |
| #105 | Setup do Repositório Git | [trello/07-infraestrutura/repositorio-e-firebase/outras-versoes/card-105-setup-do-repositorio-git](trello/07-infraestrutura/repositorio-e-firebase/outras-versoes/card-105-setup-do-repositorio-git/README.md) |
| #106 | A: Inicialização do Projeto React e Tailwind (Web) | [trello/04-backoffice-web/00-setup/inicializacao-react-tailwind](trello/04-backoffice-web/00-setup/inicializacao-react-tailwind/README.md) |
| #107 | A: Autenticação e Roteamento Privado (Web) | [trello/04-backoffice-web/autenticacao/implementacao-auth-rotas-privadas](trello/04-backoffice-web/autenticacao/implementacao-auth-rotas-privadas/README.md) |
| #108 | A: Setup Base da App Cliente (Kotlin) | [trello/05-app-cliente/00-setup/setup-base-kotlin](trello/05-app-cliente/00-setup/setup-base-kotlin/README.md) |
| #109 | B: Setup Base da App Guimágua (Kotlin) | [trello/06-app-empresa/00-setup/setup-base-kotlin](trello/06-app-empresa/00-setup/setup-base-kotlin/README.md) |
| #110 | B: Autenticação Central e RBAC Dinâmico (App Guimágua) | [trello/06-app-empresa/00-setup/autenticacao-rbac](trello/06-app-empresa/00-setup/autenticacao-rbac/README.md) |
| #111 | B: Setup de Interfaces Nativas (Câmara e GPS) | [trello/06-app-empresa/00-setup/camara-e-gps](trello/06-app-empresa/00-setup/camara-e-gps/README.md) |
| #112 | Diagrama de Classes - Modelos de Dados (Data Classes) | [trello/02-arquitetura-e-dados/diagramas-classes-mobile/01-modelos-dados](trello/02-arquitetura-e-dados/diagramas-classes-mobile/01-modelos-dados/README.md) |
| #113 | Diagrama de Classes - Repositórios e Serviços (Backend) | [trello/02-arquitetura-e-dados/diagramas-classes-mobile/02-repositorios-servicos](trello/02-arquitetura-e-dados/diagramas-classes-mobile/02-repositorios-servicos/README.md) |
| #114 | Diagrama de Classes - ViewModels (App Técnico e Comercial) | [trello/02-arquitetura-e-dados/diagramas-classes-mobile/03-viewmodels-app-empresa](trello/02-arquitetura-e-dados/diagramas-classes-mobile/03-viewmodels-app-empresa/README.md) |
| #115 | Diagrama de Classes - ViewModels (App Cliente) e Ecrãs de Login | [trello/02-arquitetura-e-dados/diagramas-classes-mobile/04-viewmodels-app-cliente-login](trello/02-arquitetura-e-dados/diagramas-classes-mobile/04-viewmodels-app-cliente-login/README.md) |
| #116 | Diagrama de Classes - Global | [trello/02-arquitetura-e-dados/diagramas-classes-mobile/05-global](trello/02-arquitetura-e-dados/diagramas-classes-mobile/05-global/README.md) |
| #117 | Análise Funcional das Classes (Por Camada) | [trello/02-arquitetura-e-dados/diagramas-classes-mobile/06-analise-funcional-classes](trello/02-arquitetura-e-dados/diagramas-classes-mobile/06-analise-funcional-classes/README.md) |
| #120 | Configuração inicial do repositório e Firebase | [trello/07-infraestrutura/repositorio-e-firebase](trello/07-infraestrutura/repositorio-e-firebase/README.md) |
| #123 | Prompt AI WEB | [trello/00-projeto/prompt-ai-web](trello/00-projeto/prompt-ai-web/README.md) |
| #124 | A: Ecrã de Tickets (Pedidos & Orçamentos) | [trello/04-backoffice-web/tickets/implementacao](trello/04-backoffice-web/tickets/implementacao/README.md) |
| #125 | A: Ecrã de Agenda (Planeamento & Rotas) | [trello/04-backoffice-web/agenda/implementacao](trello/04-backoffice-web/agenda/implementacao/README.md) |
| #126 | A: Ecrã de Dashboard (Visão Geral) | [trello/04-backoffice-web/dashboard/implementacao](trello/04-backoffice-web/dashboard/implementacao/README.md) |
| #127 | A: Ecrã de Relatórios (Reports & Histórico) | [trello/04-backoffice-web/relatorios/implementacao](trello/04-backoffice-web/relatorios/implementacao/README.md) |
| #128 | B: Entidades Base & Catálogos | [trello/04-backoffice-web/clientes-e-piscinas/implementacao](trello/04-backoffice-web/clientes-e-piscinas/implementacao/README.md) |
| #129 | B: Ecrã de Equipa & Utilizadores (Team) | [trello/04-backoffice-web/equipa-tecnicos/implementacao](trello/04-backoffice-web/equipa-tecnicos/implementacao/README.md) |
| #130 | B: Ecrã de Catálogo de Serviços (Services) | [trello/04-backoffice-web/servicos/implementacao](trello/04-backoffice-web/servicos/implementacao/README.md) |
| #131 | B: Ecrã de Inventário & Stock (Inventory) | [trello/04-backoffice-web/inventario/implementacao](trello/04-backoffice-web/inventario/implementacao/README.md) |
