# Operação

Como preparar o ambiente, onde ficam a configuração e os segredos, como se trabalha com o Git e a CI, e como se publica. O alojamento está decidido na D-26; as regras e os índices estão em [`../03-dados/`](../03-dados/README.md).

## Onde corre cada coisa

| Componente | Onde | Quem publica | Como |
|---|---|---|---|
| Backoffice | Firebase Hosting (https://guimagua-app.web.app) | Product owner ou responsável de grupo | `npx firebase-tools deploy --only hosting`, a partir da `main` atualizada |
| Regras do Firestore e do Storage | Projeto Firebase | **Só o product owner, na consola** (D-13) | Copiar de [`../03-dados/regras/`](../03-dados/regras/) e publicar |
| Índices do Firestore | Projeto Firebase | Product owner, na consola | Lista em [`../03-dados/indices.md`](../03-dados/indices.md) |
| App Guimágua e App Cliente | Telemóveis Android | Quem testa | APK de depuração (`assembleDebug` / `installDebug`); sem Play Store (D-26) |
| Simulador | Docker no miniPC do product owner, 24/7 | Product owner | `docker compose up -d --build` ([`../07-simulador/`](../07-simulador/README.md)) |

## Preparar o ambiente

### Backoffice (`guimagua-web-backoffice`)

1. **Node.js 22** e **GitHub CLI** (`winget install GitHub.cli`, depois `gh auth login`).
2. `npm ci` (instala as versões exatas do `package-lock.json`).
3. Copiar `.env.example` para `.env.local` e preencher (ver "Configuração e segredos"). O `.env.local` nunca vai para o Git.
4. `npm run dev` abre o backoffice em http://localhost:5173. No Windows, se o PowerShell bloquear scripts, usar `npm.cmd run …`.
5. Antes de cada PR: `npm run lint` e `npm run build`, sem erros nem avisos.

### Apps Android (`guimagua-app-interna`, `guimagua-app-cliente`)

1. **JDK 21** e **Android Studio** com o SDK da plataforma 37.
2. Clonar num caminho **sem acentos nem espaços** (o Android Gradle Plugin recusa, no Windows, caminhos como `Guimágua`). Em alternativa, `android.overridePathCheck=true` no `gradle.properties` do utilizador (`%USERPROFILE%\.gradle\`), nunca no do projeto.
3. Descarregar o `google-services.json` da consola do Firebase (Definições do projeto › as tuas apps › a app Android de cada pacote) para `app/google-services.json`.
4. Só na App Guimágua: `staffEmailBase=…` no `local.properties`, com o mesmo valor do `VITE_STAFF_EMAIL_BASE` do backoffice (D-16).
5. Comandos: `bash scripts/check-layers.sh` (fronteiras entre camadas) e `./gradlew lint testDebugUnitTest assembleDebug` (no PowerShell, `.\gradlew.bat …`). O APK fica em `app/build/outputs/apk/debug/`.

### Simulador (`guimagua-simulador`)

Docker Desktop (com WSL 2), a chave da conta de serviço em `secrets/service-account.json` e o `.env` a partir do `.env.example`. Passo a passo no `README.md` do repositório e em [`../07-simulador/`](../07-simulador/README.md).

## Configuração e segredos

| O quê | Onde fica | No Git? | Quem tem |
|---|---|---|---|
| `VITE_FIREBASE_*` (6 chaves da app Web) | `.env.local` do backoffice | Não (`.gitignore`: `.env`, `.env.*`) | Cada programador do backoffice |
| `VITE_STAFF_EMAIL_BASE` | `.env.local` do backoffice | Não | Igual ao `staffEmailBase` da App Guimágua |
| `google-services.json` | `app/` de cada app Android | Não | Cada programador Android |
| `staffEmailBase` | `local.properties` da App Guimágua | Não | Programadores da App Guimágua |
| Chave da conta de serviço do simulador (função **Cloud Datastore User**) | `secrets/service-account.json` no miniPC | Não (`.gitignore` e `.dockerignore`) | Só o product owner |
| `GOOGLE_SERVICES_JSON` | Secret do GitHub dos repositórios das apps | — | CI (sem ele, a CI compila com um ficheiro fictício) |
| `SYNC_PR_TOKEN` | Secret do GitHub dos repositórios com grupos | — | Workflow que abre os PR de sincronização |

A configuração da app Web e o `google-services.json` não são segredos fortes (vão dentro do site e do APK): a proteção dos dados está nas regras de segurança. Mesmo assim, não vão para o Git, para não ficarem ligados a um projeto por engano. Nunca se colam chaves, tokens nem palavras-passe no chat de um agente nem nos PR.

**Agentes de IA:** o `.claude/settings.json` do backoffice proíbe ler e editar `.env` e `.env.*`, fazer push para `main`, `grupo-a` e `grupo-b`, fazer push forçado e `gh pr merge --admin`; pede confirmação antes de `npm install`, `git commit`, `git push` e `git checkout`.

**Nota:** a `main` do backoffice tem um ficheiro `env.local` (sem ponto), vazio, que entrou num commit de 04/12/2026. Não tem dados; pode ser apagado num PR `chore/*`.

## Git e CI

| Repositório | Branches | Fluxo | CI (em cada PR e push) |
|---|---|---|---|
| Backoffice | `main`, `grupo-a`, `grupo-b` | `feat/<a\|b>-*` → `grupo-<a\|b>` → `main`; `chore/*` → `main` | `lint-build`: Node 22, `npm ci`, `npm run lint`, `npm run build` |
| App Guimágua e App Cliente | `main`, `grupo-a`, `grupo-b` | Igual | `lint-build`: JDK 21, `google-services.json`, `check-layers.sh`, `gradlew lint`, `testDebugUnitTest`, `assembleDebug`; guarda o relatório de lint |
| Simulador | `main` | `feat/*` ou `chore/*` → `main` | `node --check`, `npm test`, ensaio `--dry-run --once`, `docker build` |

- **Merge:** módulo para o grupo com squash; promoção do grupo para a `main` e `chore/*` com merge commit. Só com a CI verde e sem conflitos; com uma aprovação de outra pessoa, exceto nos PR do product owner (D-15).
- **Sincronização:** cada merge na `main` corre o workflow `sync_groups.yml`, que abre os PR `main → grupo-a` e `main → grupo-b` (se o grupo estiver atrasado e ainda não houver PR). O responsável de cada grupo faz o merge com a CI verde. Antes de começar uma feature: `git fetch origin` e `git log --oneline origin/grupo-<a|b>..origin/main` tem de vir vazio.
- **Proteção dos branches** (rulesets do GitHub, G-02): na `main` e, nos repositórios com grupos, em `grupo-a` e `grupo-b`, só se entra por PR com o check `lint-build` verde; não se pode apagar o branch nem fazer push forçado. Os rulesets não exigem aprovações: a aprovação de outra pessoa é regra da equipa (D-15 dispensa-a ao product owner).
- **Comandos do Claude Code no backoffice:** `/novo-modulo`, `/fechar-modulo`, `/publicar grupo-a|grupo-b` (em `.claude/skills/`).

## Publicar o backoffice

1. `git checkout main` e `git pull` (a `main` tem de ter tudo o que vai ser publicado).
2. `npm ci`, `npm run lint`, `npm run build`.
3. Uma vez por máquina: `npx firebase-tools login` e `npx firebase-tools use --add` (preenche o `.firebaserc`).
4. `npx firebase-tools deploy --only hosting`. **Nunca** `firebase deploy` sem `--only hosting`: publicaria as regras (D-13).
5. Abrir https://guimagua-app.web.app e confirmar que entra. O `firebase.json` serve a SPA (`rewrites` para `/index.html`), guarda os `assets/` em cache por um ano e o `index.html` sem cache, por isso uma publicação nova aparece logo.

## Publicar as regras e os índices (só o product owner)

1. Na consola do Firebase › Firestore › **Regras**, colar o conteúdo de [`../03-dados/regras/firestore.rules.txt`](../03-dados/regras/firestore.rules.txt) (as linhas de comentário do início podem ir junto), usar o **simulador de regras** com uma conta de cada perfil e publicar. A versão de 14/12/2026 traz a P-01 e a P-05, testadas no emulador ([`../03-dados/regras-firestore.md`](../03-dados/regras-firestore.md#como-testar-uma-alteração-às-regras)).
2. Na consola › Storage › **Regras**, comparar com [`../03-dados/regras/storage.rules.txt`](../03-dados/regras/storage.rules.txt) (P-06) e publicar.
3. Na consola › Firestore › **Índices**, confirmar os 16 índices compostos de [`../03-dados/indices.md`](../03-dados/indices.md) (o 16, de `stock_movements`, foi criado a 14/12/2026). Um índice em falta aparece como erro com um link que o cria.
4. Quando um PR precisa de regras novas, descreve-as na descrição; o product owner publica-as e atualiza a cópia em `03-dados/regras/` num PR `chore/*`.

## Custos e quotas

O projeto está no plano Blaze (D-14) para ter o Storage e o AI Logic, mas tudo foi feito para caber na utilização gratuita. O único gasto previsto é a simulação da vistoria (cerca de 0,07 $ por imagem, orçamento de 50 €, D-21). Detalhes, contas e alertas de faturação em [`../03-dados/quotas-custos.md`](../03-dados/quotas-custos.md).

**Fim do período de teste do Blaze (P-04):** por volta de 22/02/2027. Se a apresentação for depois dessa data, passar a conta de faturação a paga antes, ou o Storage e o AI Logic deixam de funcionar.

## App Check (P-02)

A App Guimágua pede um token do App Check no arranque. A obrigatoriedade está desligada: sem os passos abaixo, tudo funciona como antes. Só o product owner os faz, na consola do Firebase › **App Check**.

1. **Apps:** registar a App Guimágua (`pt.guimagua.interna`) com o fornecedor **Play Integrity**. Pede a impressão digital SHA-256 da chave de assinatura; serve para as builds de release.
2. **Tokens de depuração** (as builds que se instalam são de debug, D-26): em cada telemóvel, abrir a app uma vez com o cabo ligado e procurar no logcat a linha `Enter this debug secret into the allow list in the Firebase Console` (Android Studio › Logcat, filtro `DebugAppCheckProvider`). Na consola › Apps › menu da app › **Gerir tokens de depuração**, acrescentar esse token com o nome do telemóvel. O token é um segredo: não vai para o Git, nem para o chat, nem para a documentação.
3. **APIs › Firebase AI Logic:** ver nas métricas que os pedidos chegam "verificados". Só então carregar em **Aplicar** (obrigatoriedade). A partir daí, um telemóvel sem token registado não gera simulações ("Não foi possível gerar a simulação").
4. Não aplicar a obrigatoriedade ao Firestore nem ao Storage: o backoffice e a App Cliente não têm App Check e deixariam de funcionar.

Para desfazer: na mesma página, **Não aplicar**. O efeito é imediato.

## Quando algo corre mal

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| "The query requires an index" ou lista vazia com erro na consola do browser | Índice composto em falta | Abrir o link do erro (cria o índice) ou ver [`../03-dados/indices.md`](../03-dados/indices.md) |
| "Missing or insufficient permissions" | Regras publicadas diferentes das de `03-dados/regras/` | Comparar e publicar (só o product owner) |
| App Guimágua: "Falta configurar a base de email da equipa" | `staffEmailBase` em falta no `local.properties` | Acrescentar e voltar a compilar |
| App Guimágua pede sempre nova palavra-passe | Regra de `users` não deixa pôr `must_change_password` a `false` | Publicar as regras de [`../03-dados/regras-firestore.md`](../03-dados/regras-firestore.md) |
| Dashboard e App Cliente: "Sem dados" no sensor | Simulador parado ou miniPC desligado | `docker compose ps` e `docker compose logs -f simulador` no miniPC |
| Gradle recusa o caminho do projeto | Caminho com acentos (`Guimágua`) | Clonar noutro caminho ou `overridePathCheck` no `gradle.properties` do utilizador |
| Grupo atrasado em relação à `main` | PR de sincronização por fazer | Fazer merge do PR `main → grupo-<a\|b>` |
