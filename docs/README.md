# Documentação do projeto Guimágua Smart Pool

Documentação técnica e funcional do sistema **tal como está implementado**, preparada para a 2.ª entrega (D-27). Serve os quatro repositórios do projeto; vive aqui, no backoffice, para haver uma só fonte.

## O sistema em resumo

A Guimágua constrói, remodela e mantém piscinas. O sistema liga a empresa, a equipa no terreno e os clientes através de um único projeto Firebase.

| Componente | Para quem | O que faz | Tecnologia | Repositório |
|---|---|---|---|---|
| **Backoffice Web** | Administração (uma conta `admin`) | Clientes e piscinas, equipa, catálogo de serviços, inventário, agenda, pedidos e orçamentos, relatórios, dashboard com alertas e telemetria | React 19, Vite 8, Tailwind CSS 4, Firebase JS SDK; publicado no Firebase Hosting | `AM2026-2027/guimagua-web-backoffice` |
| **App Guimágua** | Técnicos e comerciais | Técnico: agenda do dia, check-in, checklist, leituras com comparação ao sensor, produtos gastos, fotografias, assinatura, avarias, diagnóstico e orçamento técnico. Comercial: vistorias com simulação da piscina por IA | Android, Kotlin, Jetpack Compose, Hilt | `AM2026-2027/guimagua-app-interna` |
| **App Cliente** | Clientes finais | Conta ligada à ficha, telemetria e alertas da piscina, próximas visitas, pedidos de assistência, histórico de relatórios com PDF | Android, Kotlin, Jetpack Compose, Hilt | `AM2026-2027/guimagua-app-cliente` |
| **Simulador** | (sistema) | Escreve telemetria realista, com anomalias, enquanto não há sensores | Node 22, Docker, `firebase-admin` | `AM2026-2027/guimagua-simulador` |
| **Firebase** | Todos | Auth, Cloud Firestore, Storage, AI Logic, Hosting | Projeto `guimagua-app`, plano Blaze | — |

```mermaid
flowchart LR
    admin([Admin]) --> BO[Backoffice Web]
    tec([Técnico / Comercial]) --> AG[App Guimágua]
    cli([Cliente]) --> AC[App Cliente]
    SIM[Simulador Docker] -->|telemetria| FS
    BO --> FS[(Cloud Firestore)]
    AG --> FS
    AC --> FS
    BO --> ST[(Storage)]
    AG --> ST
    AC --> ST
    BO --> AUTH[Firebase Auth]
    AG --> AUTH
    AC --> AUTH
    AG --> AI[Firebase AI Logic]
```

## Por onde começar

| Quero… | Ler |
|---|---|
| Perceber os dados (coleções, campos, quem escreve) | [`modelo-dados.md`](modelo-dados.md) |
| Saber porque é que algo é assim | [`decisoes.md`](decisoes.md) |
| Saber o que foi pedido e o que está feito | [`01-requisitos/`](01-requisitos/README.md) |
| Perceber como o sistema está construído | [`02-arquitetura/`](02-arquitetura/README.md) |
| Ver as regras de segurança, índices e custos | [`03-dados/`](03-dados/README.md) |
| Trabalhar num módulo do backoffice | [`modulos.md`](modulos.md) e o `AGENTS.md` do repositório |
| Ver um módulo do backoffice ou uma app | [`04-backoffice/`](04-backoffice/README.md), [`05-app-cliente/`](05-app-cliente/README.md), [`06-app-guimagua/`](06-app-guimagua/README.md), [`07-simulador/`](07-simulador/README.md) |
| Perceber o produto e os termos | [`00-visao-geral/`](00-visao-geral/README.md) |
| Preparar o ambiente, publicar, tratar segredos | [`08-operacao/`](08-operacao/README.md) |
| Testar o sistema completo | [`09-testes/teste-final.md`](09-testes/teste-final.md) |
| Usar o sistema (por perfil) | [`10-manuais/`](10-manuais/README.md) |
| Ver as specs originais do Trello | [`_arquivo/`](_arquivo/README.md) |

## Estrutura

| Pasta | Conteúdo | Estado |
|---|---|---|
| [`00-visao-geral/`](00-visao-geral/README.md) | Produto, componentes, perfis, glossário (PT ↔ campos), estado do projeto, histórico | ✅ |
| [`01-requisitos/`](01-requisitos/README.md) | Cada RF e RNF da 1.ª entrega com o estado final, a evidência (código, PR, testes) e o que mudou por decisão; matriz de rastreabilidade | ✅ |
| [`02-arquitetura/`](02-arquitetura/README.md) | C4, arquitetura de cada componente, diagramas de sequência e de estados atualizados | ✅ |
| [`03-dados/`](03-dados/README.md) | Validações, regras do Firestore e do Storage, índices, ficheiros, quotas e custos | ✅ |
| [`04-backoffice/`](04-backoffice/README.md) | Um documento por módulo: ecrãs, comportamento, validações, leituras e escritas, limitações; protótipos | ✅ |
| [`05-app-cliente/`](05-app-cliente/README.md) | Ecrãs, regras, dados, testes e protótipos da App Cliente | ✅ |
| [`06-app-guimagua/`](06-app-guimagua/README.md) | Perfis técnico e comercial da App Guimágua: ecrãs, regras, dados, offline, testes | ✅ |
| [`07-simulador/`](07-simulador/README.md) | Configuração, comandos, cenários forçados, registos e testes do simulador | ✅ |
| [`08-operacao/`](08-operacao/README.md) | Ambiente, configuração e segredos, Git e CI, publicação do backoffice, das regras e dos índices, custos, problemas comuns | ✅ |
| [`09-testes/`](09-testes/README.md) | Testes automáticos e [guião do teste final](09-testes/teste-final.md) | ✅ |
| [`10-manuais/`](10-manuais/README.md) | Manuais de utilizador: administrador, técnico, comercial, cliente | ✅ |
| [`modelo-dados.md`](modelo-dados.md) | Modelo de dados oficial | ✅ |
| [`decisoes.md`](decisoes.md) | Decisões D-01 a D-27, pendentes e ações no GitHub | ✅ |
| [`modulos.md`](modulos.md) | Mapa dos módulos do backoffice para planear trabalho | ✅ |
| [`prompts/`](prompts/arranque-modulo.md) | Prompt de arranque de módulo para agentes sem o `/novo-modulo` | ✅ |
| [`_arquivo/`](_arquivo/README.md) | Material do Trello e da 1.ª entrega, só como registo histórico | ✅ |

## Precedência

Quando dois documentos se contradizem, vale o primeiro desta lista:

1. o `AGENTS.md` do repositório em causa;
2. [`decisoes.md`](decisoes.md) (a decisão mais recente prevalece sobre a mais antiga);
3. [`modelo-dados.md`](modelo-dados.md) e [`03-dados/`](03-dados/README.md);
4. a restante documentação desta pasta;
5. o material de [`_arquivo/`](_arquivo/README.md).

## Convenções da documentação

- Português de Portugal; nomes de código, coleções e campos em inglês, entre acentos graves.
- Datas no formato `dd/mm/aaaa`; horas em `Europe/Lisbon`.
- Diagramas em Mermaid (o GitHub mostra-os diretamente).
- Cada afirmação sobre o comportamento é confirmada no código; quando o código muda, a documentação muda no mesmo PR ou num `chore/docs-*` logo a seguir.
- `docs/modelo-dados.md` e `docs/decisoes.md` são ficheiros partilhados: só mudam por PR `chore/*` para a `main` (`AGENTS.md`, secção 3).

## Organização da equipa

Dois grupos, **A** (dashboard, pedidos, agenda, relatórios) e **B** (clientes, equipa, serviços, inventário), com branches `grupo-a` e `grupo-b`. Cada funcionalidade nasce num `feat/<a|b>-<modulo>`, entra no grupo por PR e chega à `main` por PR de promoção. A CI (lint e build no backoffice; camadas, lint, testes e build nas apps) tem de estar verde. Os rulesets do GitHub (G-02) obrigam a entrar por PR com o check `lint-build` verde e impedem o push forçado e apagar os branches protegidos. Detalhe no `AGENTS.md` de cada repositório.
