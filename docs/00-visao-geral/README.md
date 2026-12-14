# Visão geral

## O produto

A **Guimágua** constrói, remodela e faz a manutenção de piscinas. O **Guimágua Smart Pool** é o sistema que liga a gestão da empresa ao trabalho no terreno e aos clientes:

- o **escritório** marca visitas, gere clientes, equipa, catálogo e stock, e responde a pedidos;
- os **técnicos** fazem as visitas com o telemóvel: leituras da água, produtos, fotografias, assinatura e diagnóstico de avarias;
- os **comerciais** fazem vistorias a obras novas e remodelações, com uma simulação da piscina gerada por IA;
- os **clientes** veem o estado da água da piscina, fazem pedidos e descarregam o relatório de cada visita.

## Componentes

| Componente | Quem usa | Tecnologia | Repositório | Onde corre |
|---|---|---|---|---|
| **Backoffice Web** | Administrador (`admin`) | React 19, Vite 8, Tailwind 4, Firebase JS SDK | `guimagua-web-backoffice` | Firebase Hosting: https://guimagua-app.web.app |
| **App Guimágua** | Técnicos e comerciais | Android, Kotlin, Jetpack Compose, Hilt | `guimagua-app-interna` | Telemóveis Android 8 ou mais recente (APK de depuração) |
| **App Cliente** | Clientes | Android, Kotlin, Jetpack Compose, Hilt | `guimagua-app-cliente` | Telemóveis Android 8 ou mais recente (APK de depuração) |
| **Simulador de telemetria** | (nenhum utilizador: faz de sensor) | Node.js, `firebase-admin` | `guimagua-simulador` | Docker num miniPC ligado 24/7 |
| **Firebase** | Todos | Auth, Cloud Firestore, Storage, AI Logic | — | Projeto Firebase único, plano Blaze dentro das quotas gratuitas |

Não há servidor próprio nem Cloud Functions: as apps e o backoffice falam diretamente com o Firebase, e as regras de segurança decidem o que cada perfil pode ler e escrever. A arquitetura está em [`../02-arquitetura/`](../02-arquitetura/README.md).

## Perfis

| Perfil | Onde entra | Como é criada a conta | O que faz |
|---|---|---|---|
| **Administrador** | Backoffice | Uma só conta, criada na consola do Firebase | Tudo o que é de gestão: clientes, piscinas, equipa, catálogo, inventário, agenda, pedidos, orçamentos, relatórios, limiares de alerta |
| **Técnico** | App Guimágua (Serviços do dia) | No backoffice › Equipa, com palavra-passe temporária (D-16) | Agenda do dia, intervenção (check-in, checklist, leituras, produtos, fotografias, assinatura, fecho), anomalias e diagnóstico de avarias com orçamento |
| **Comercial** | App Guimágua (Vistorias) | No backoffice › Equipa | Vistorias comerciais: tipo de projeto, medidas, foto do local, simulação por IA |
| **Cliente** | App Cliente | Na própria app (email e palavra-passe); liga-se à ficha que o escritório criou com o mesmo email (D-08, D-25) | Estado da água, próxima visita, pedidos (avaria, orçamento, visita), relatórios em PDF, dados de faturação |

## Glossário

| Termo (PT) | No código e no Firestore | Notas |
|---|---|---|
| Cliente / ficha de cliente | `clients` | Número de cliente sequencial (`settings/counters`); pode ter conta na App Cliente (`user_id`) |
| Piscina | `pools` | Um cliente pode ter várias; tipo, tratamento (cloro, sal), dimensões, volume, equipamentos |
| Serviço | `services` | Tipo de visita do catálogo: manutenção, reparação, vistoria comercial; checklist e produtos previstos |
| Visita / intervenção / agendamento | `appointments` | Uma ida a uma piscina, de um técnico ou comercial: Agendado → Em curso → Concluído (ou Cancelado) |
| Vistoria comercial | `appointments` com um serviço `commercial_survey` | Dados no mapa `survey` (D-21) |
| Check-in | `checkin_timestamp` | Marca o início da visita; passa a "Em curso" |
| Fecho | `status: completed` | Grava tudo num só `WriteBatch` (RNF-TEC02) |
| Pedido | `tickets` | Do cliente ou do técnico: avaria, orçamento, manutenção; Pendente de triagem → Em triagem → Respondido |
| Anomalia / avaria | `tickets` com `category: breakdown` | Reportada pelo cliente ou pelo técnico; segue o fluxo do orçamento técnico (D-20) |
| Diagnóstico | `tickets.diagnosis` | Feito pelo técnico numa visita marcada a partir da avaria |
| Orçamento técnico | `tickets.quote_items`, `quote_status` | Linhas de peças, serviços, mão de obra e artigos sem preço |
| Artigo / consumível | `consumables` | Stock físico, comprometido e projetado (D-10); SKU por categoria |
| Movimento de stock | `stock_movements` | Entrada ou saída, com a origem: stock inicial, ajuste, intervenção |
| Leitura (manual) | `pool_readings` | pH, cloro, temperatura, salinidade, registados pelo técnico no fecho |
| Telemetria / sensor | `pool_telemetry/{pool}` | Valores em tempo real, hoje do simulador (D-22) |
| Limiares de alerta | `settings/alert_thresholds` | Valores mínimo e máximo ideais e tolerâncias da comparação com o sensor |
| Relatório da intervenção | (gerado a partir da visita) | Impresso no backoffice; PDF gerado no telemóvel na App Cliente (D-24) |
| SLA | (calculado) | Prazo de resposta a um pedido: crítico quando faltam 6 h ou menos |

## Estado do projeto (14/12/2026)

- Os **oito módulos do backoffice** estão implementados e publicados.
- As **duas apps** têm todos os requisitos funcionais da 1.ª entrega, exceto as notificações (RF-GLB01).
- O **simulador** corre no miniPC e alimenta o dashboard, a App Cliente e a comparação com o sensor na App Guimágua.
- Dos 29 requisitos: 14 implementados, 9 com alterações por decisão, 3 parciais, 2 substituídos e 1 por fazer ([`../01-requisitos/`](../01-requisitos/README.md)).
- **Por fazer antes da entrega:** o teste completo ([`../09-testes/teste-final.md`](../09-testes/teste-final.md)), a criação do índice 16, a publicação das regras ([`../03-dados/`](../03-dados/README.md)) a publicação das regras com a P-01 e a P-05, a configuração do App Check na consola (P-02) e a comparação das regras do Storage (P-06). Os pendentes estão em [`../decisoes.md`](../decisoes.md); a P-03, a P-07 e a P-08 já foram resolvidas e falta vê-las com login.

## Histórico

| Data | Marco |
|---|---|
| 12/11/2026 | Repositórios do backoffice e das apps criados |
| Novembro de 2026 | 1.ª entrega (antes do código): requisitos, user stories, protótipos Figma, modelo de dados, diagramas (material do Trello em [`../_arquivo/`](../_arquivo/README.md)) |
| 20/11/2026 | Backoffice inicializado (React, Vite, Tailwind, React Router) |
| 24/11/2026 | Decisões D-01 a D-15: só backoffice na web, modelo de dados da App Android, grupos A e B, Storage, stock, limiares, regras publicadas pelo product owner, plano Blaze |
| 26/11/2026 | D-16: contas da equipa com username e primeiro acesso |
| 04/12/2026 | D-17 a D-19: notificações locais, perfis nas apps, sem vendas nas apps; App Empresa e App Comercial juntam-se na App Guimágua |
| 09/12/2026 | D-20 e D-21: anomalias com orçamento técnico; simulação da piscina por IA |
| 10/12/2026 | D-22: telemetria simulada; repositório do simulador |
| 14/12/2026 | D-23 a D-27: preços no relatório, PDF no dispositivo, fichas duplicadas, alojamento, documentação da 2.ª entrega; P-07 encontrada e resolvida |
