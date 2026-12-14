# Arquitetura

Como o sistema está construído: as componentes, como comunicam e como cada uma está organizada por dentro.

| Documento | Conteúdo |
|---|---|
| Este ficheiro | Princípios, contexto (C4 nível 1) e contentores (C4 nível 2) |
| [`backoffice.md`](backoffice.md) | Backoffice Web: 4 camadas, rotas, autenticação, módulos, padrões de estado |
| [`apps-android.md`](apps-android.md) | App Guimágua e App Cliente: `domain`/`data`/`ui`, Hilt, navegação, offline, ficheiros |
| [`simulador.md`](simulador.md) | Simulador de telemetria: ciclo, modelo, anomalias, escrita |
| [`sequencias.md`](sequencias.md) | Diagramas de sequência dos fluxos principais |
| [`estados.md`](estados.md) | Máquinas de estados: visita, pedido, orçamento técnico, conta do cliente |

Os diagramas da 1.ª fase (C4 em imagem, sequência e classes em PlantUML) estão em [`../_arquivo/trello/02-arquitetura-e-dados/`](../_arquivo/trello/02-arquitetura-e-dados/README.md). Diferem do sistema atual sobretudo no Google Drive, nas Custom Claims e no FCM.

## Princípios

1. **Sem servidor próprio.** As três aplicações falam diretamente com o Firebase. Não há API nem Cloud Functions (D-14): a lógica de negócio vive nas aplicações e a segurança nas regras do Firestore e do Storage.
2. **Um projeto Firebase partilhado** (`guimagua-app`) e um **modelo de dados único** ([`../modelo-dados.md`](../modelo-dados.md)).
3. **Camadas com fronteiras verificadas:** só uma camada de cada aplicação fala com o Firebase. No backoffice, `src/services/`; nas apps, `data/` e `core/di/`. A CI recusa um PR que quebre a regra (`scripts/check-layers.sh` nas apps).
4. **Operações com vários documentos são atómicas** (transações e batches), para não deixar dados a meio.
5. **Offline nas apps:** a cache persistente do Firestore deixa trabalhar sem rede e sincroniza depois.
6. **Custo zero** dentro da utilização gratuita, exceto a simulação por IA (D-21).

## Contexto (C4, nível 1)

```mermaid
flowchart TB
    admin([Administrador<br/>gere a empresa])
    tec([Técnico<br/>manutenções e reparações])
    com([Comercial<br/>vistorias de obra])
    cli([Cliente<br/>dono da piscina])

    sys[[Sistema Guimágua Smart Pool]]

    sensor[/Sensores das piscinas<br/>futuro: hoje, o simulador/]
    google[(Google Cloud / Firebase)]
    gemini[(Gemini, através do<br/>Firebase AI Logic)]
    maps[/Apps de navegação e telefone<br/>do dispositivo/]

    admin -->|gere clientes, equipa, agenda,<br/>pedidos, stock, relatórios| sys
    tec -->|agenda, intervenção, avarias,<br/>diagnóstico| sys
    com -->|vistorias e simulação| sys
    cli -->|telemetria, pedidos, relatórios| sys
    sensor -->|telemetria| sys
    sys --- google
    sys -->|gerar imagem| gemini
    sys -->|abrir morada, ligar| maps
```

## Contentores (C4, nível 2)

```mermaid
flowchart LR
    subgraph Utilizadores
      admin([Admin])
      staff([Técnico / Comercial])
      client([Cliente])
    end

    subgraph Browser
      BO["Backoffice Web<br/>React 19 + Vite 8 + Tailwind 4<br/>Firebase JS SDK"]
    end

    subgraph Android
      AG["App Guimágua<br/>Kotlin + Compose + Hilt<br/>Firebase Android SDK"]
      AC["App Cliente<br/>Kotlin + Compose + Hilt<br/>Firebase Android SDK"]
    end

    subgraph "miniPC (Docker)"
      SIM["Simulador<br/>Node 22 + firebase-admin"]
    end

    subgraph "Firebase (projeto guimagua-app)"
      HOST[Hosting<br/>guimagua-app.web.app]
      AUTH[Authentication<br/>email e palavra-passe]
      FS[(Cloud Firestore<br/>+ regras)]
      ST[(Cloud Storage<br/>+ regras)]
      AI[AI Logic<br/>Gemini Developer API]
    end

    admin --> BO
    staff --> AG
    client --> AC
    HOST -->|serve os ficheiros estáticos| BO
    BO --> AUTH & FS & ST
    AG --> AUTH & FS & ST & AI
    AC --> AUTH & FS & ST
    SIM -->|SDK de administração,<br/>fora das regras| FS
```

| Contentor | Responsabilidade | Fala com |
|---|---|---|
| Backoffice Web | Gestão completa; única aplicação com perfil `admin` | Auth (sessão e criação de contas da equipa), Firestore (tudo), Storage (só leitura) |
| App Guimágua | Trabalho no terreno: agenda, intervenção, avarias, diagnóstico, vistoria | Auth, Firestore (com cache offline), Storage (fotografias, assinatura), AI Logic (simulação) |
| App Cliente | Acompanhamento da piscina, pedidos, relatórios | Auth (registo e confirmação do email), Firestore, Storage (fotografias dos pedidos, leitura das da visita) |
| Simulador | Telemetria das piscinas ativas | Firestore, com uma conta de serviço |
| Firebase Hosting | Serve o backoffice (SPA) | — |

## Comunicação entre componentes

As componentes **não falam diretamente entre si**: comunicam através dos documentos do Firestore, com subscrições em tempo real onde é preciso.

| De → para | Através de | Exemplo |
|---|---|---|
| Backoffice → App Guimágua | `appointments` | Uma visita marcada aparece na agenda do técnico (subscrição) |
| App Guimágua → Backoffice | `appointments`, `pool_readings`, `tickets`, `stock_movements` | O fecho da intervenção aparece nos relatórios, no stock e no dashboard |
| App Cliente → Backoffice | `tickets`, `clients` | Um pedido entra na fila de triagem; um registo cria ou liga a ficha |
| Backoffice → App Cliente | `tickets`, `appointments`, `settings` | Resposta ao pedido, próxima visita, limiares |
| Simulador → todos | `pool_telemetry` | Valores em tempo real no dashboard, na App Cliente e na comparação da App Guimágua |

## Tecnologias e versões

| Componente | Linguagem e plataforma | Bibliotecas principais |
|---|---|---|
| Backoffice | JavaScript (ES2023), Node 22 para o build | React 19, Vite 8, Tailwind CSS 4, React Router 8, Firebase JS SDK 13 (modular), ESLint 10 |
| App Guimágua | Kotlin 2.2, Android 8.0+ (minSdk 26, targetSdk 37) | Jetpack Compose (Material 3), Hilt (KSP), Navigation Compose, Coroutines e Flow, Firebase BoM (Auth, Firestore, Storage, Crashlytics, AI Logic) |
| App Cliente | Kotlin 2.2, Android 8.0+ (minSdk 26, targetSdk 37) | Jetpack Compose (Material 3), Hilt (KSP), Navigation Compose, Coroutines e Flow, Firebase BoM (Auth, Firestore, Storage) |
| Simulador | JavaScript (ESM), Node 22 | `firebase-admin`; Docker e Docker Compose |
