# Arquitetura das apps Android

A **App Guimágua** (`pt.guimagua.interna`, técnicos e comerciais) e a **App Cliente** (`pt.guimagua.cliente`) seguem a mesma arquitetura. Cada uma tem o seu repositório, o seu `AGENTS.md` e o seu `scripts/check-layers.sh`.

## Plataforma

| | App Guimágua | App Cliente |
|---|---|---|
| Repositório | `guimagua-app-interna` | `guimagua-app-cliente` |
| Android | 8.0+ (minSdk 26), targetSdk 37 | 8.0+ (minSdk 26), targetSdk 37 |
| Kotlin / AGP | 2.2.10 / 9.5.3 | 2.2.10 / 9.5.3 |
| UI | Jetpack Compose, Material 3, Navigation Compose | Igual |
| Injeção de dependências | Hilt 2.59 (KSP) | Igual |
| Firebase (BoM) | Auth, Firestore, Storage, Crashlytics, AI Logic | Auth, Firestore, Storage |
| Assíncrono | Coroutines, `Flow`, `kotlinx-coroutines-play-services` (`await()`) | Igual |
| Versão | 0.1.0 (APK de depuração, D-26) | 0.1.0 (APK de depuração) |

## Camadas

```mermaid
flowchart TB
    subgraph ui["ui/ (Compose + ViewModel)"]
      S[Screen.kt] --> VM["ViewModel<br/>StateFlow de UiState"]
    end
    subgraph domain["domain/ (Kotlin puro)"]
      UC[UseCases] --> R[Rules<br/>validação e decisões]
      UC --> RI[[Interfaces de repositório]]
      M[Modelos]
    end
    subgraph data["data/ (Firebase)"]
      REPO[Firestore*Repository<br/>Firebase*Repository] --> DTO[DTO e mapeamento]
      MEDIA[media/: compressão, EXIF, assinatura]
    end
    subgraph core["core/"]
      DI[di/: módulos Hilt]
      TIME[time/: LisbonTime]
    end
    VM --> UC
    REPO -.implementa.-> RI
    DI -->|liga interface a implementação| REPO
    REPO --> FB[(Firebase)]
```

| Camada | Conteúdo | Pode importar | Não pode importar |
|---|---|---|---|
| `domain/` | Modelos, regras (`*Rules.kt`), casos de uso (`*UseCase.kt`), interfaces de repositório | Kotlin, `javax.inject` | Android, AndroidX, Firebase (`com.google.*`) |
| `data/` | Implementações dos repositórios, DTO, `FirestoreCollections`, erros, ficheiros | `domain/`, Firebase, Android | `ui/` |
| `ui/` | Ecrãs Compose, ViewModels, estados, rótulos PT-PT | `domain/`, Android | `data/`, Firebase |
| `core/di/` | `FirebaseModule`, `AuthModule`, `RepositoryModule` | Tudo | — |
| `core/time/` | Fuso `Europe/Lisbon` e formatação PT-PT | Kotlin, `java.time` | — |

O `scripts/check-layers.sh` corre na CI e recusa: imports `com.google.firebase` fora de `data/` e `core/di/`; `ui/` a importar `data/`; `domain/` a importar Android ou Google. Os testes unitários cobrem sobretudo `domain/` (regras e casos de uso, com repositórios falsos).

## Pacotes

**App Guimágua** (`app/src/main/java/pt/guimagua/interna/`):

| Pacote | Conteúdo |
|---|---|
| `domain/auth` | Sessão da equipa, decisão de acesso (D-18), credenciais por username (D-16), regras da palavra-passe |
| `domain/agenda` | Regras da agenda do dia (ordenação, resumo, dia selecionado) |
| `domain/intervention` | Check-in, checklist, leituras, fotografias, assinatura, anomalias, regras do fecho |
| `domain/consumables` | Produtos gastos e quantidades |
| `domain/diagnosis` | Visita de diagnóstico e orçamento técnico (D-20) |
| `domain/survey` | Vistoria comercial e simulação (D-21) |
| `domain/telemetry` | Comparação das leituras com o sensor (D-22) |
| `data/repository` | 15 repositórios: agenda, visitas, piscinas, clientes, serviços, consumíveis, leituras, limiares, telemetria, fecho, evidências, anomalias, diagnóstico, vistoria, simulação |
| `data/media` | `PhotoCompressor`, `EvidenceFiles`, `SignatureRenderer`, `DeviceLocation` (GPS no EXIF) |
| `ui/` | `auth` (início, login, mudar palavra-passe), `home` (abas por perfil), `agenda`, `intervention`, `survey`, `profile`, `navigation`, `theme` |

**App Cliente** (`app/src/main/java/pt/guimagua/cliente/`):

| Pacote | Conteúdo |
|---|---|
| `domain/auth` | Sessão, registo, confirmação do email, ligação à ficha (D-08), dados de faturação |
| `domain/telemetry` | Estado da água face aos limiares, sensor sem dados |
| `domain/requests` | Pedidos, fotografias, urgência |
| `domain/reports` | Histórico, relatório, preços (D-23) |
| `data/repository` | Clientes, piscinas, visitas, telemetria, limiares, pedidos, relatórios |
| `data/media`, `data/reports` | `PhotoCompressor`, `FirebasePhotoStorage`, `PdfReportExporter` (D-24) |
| `ui/` | `auth`, `home` (4 separadores), `pools`, `requests`, `reports`, `profile`, `navigation`, `theme` |

## Navegação

**App Guimágua:**

```mermaid
flowchart LR
    start([start]) -->|sem sessão| login
    start -->|must_change_password| change[change_password]
    start -->|sessão válida| home
    login --> change
    login --> home
    change --> home
    home["home/{role}<br/>técnico: Serviços do dia + Perfil<br/>comercial: Vistorias + Perfil"] --> intervention["intervention/{appointmentId}"]
    home --> survey["survey/{appointmentId}"]
```

**App Cliente:**

```mermaid
flowchart LR
    start([start]) -->|sem sessão| login
    login --> register
    start -->|email por confirmar| verify[verify_email]
    start -->|sem ficha| complete[complete_profile]
    start -->|pronto| home
    register --> verify
    verify --> complete
    verify --> home
    complete --> home
    home["home<br/>Início · Serviços · Piscinas · Perfil"]
```

O ecrã `start` corre o `ResolveSessionUseCase` e decide o destino; o aviso do motivo (conta inativa, sem acesso, sem rede) segue na rota do login.

## Sessão e acesso

| | App Guimágua | App Cliente |
|---|---|---|
| Entrada | Username + palavra-passe (o email é derivado, D-16) | Email + palavra-passe |
| Perfil aceite | `technician`, `commercial` (D-18) | `client` |
| Verificações | `users/{uid}` existe → perfil permitido → `is_active` → `must_change_password` | Email confirmado → ficha ligada pelo `user_id` ou, se não houver, pela ficha com o mesmo email (D-08, D-25) → ficha ativa |
| Sem rede | Mantém a sessão e mostra o aviso | Igual |
| Outros erros | Termina a sessão | Igual |

## Dados e offline

- **Firestore com cache persistente** (`persistentCacheSettings`), definida no `FirebaseModule` antes da primeira leitura. As leituras usam a cache quando não há rede; as escritas ficam em fila e sincronizam sozinhas (RNF-TEC01).
- **Subscrições** (`callbackFlow` + `addSnapshotListener`, removidas no `awaitClose`): agenda do dia, visita aberta, telemetria, pedidos do cliente.
- **Escritas atómicas:** o fecho da intervenção é um `WriteBatch` (visita, leitura, stock de cada produto com `FieldValue.increment`, movimentos); a criação da ficha na App Cliente é uma transação com o contador `settings/counters`.
- **Storage:** sem fila offline. Os envios mostram o progresso e, se falham, "Tentar de novo"; o documento é gravado antes das fotografias, que são acrescentadas ao documento depois de enviadas.
- **Fotografias:** compressão no dispositivo (lado maior até 1920 px, JPEG de qualidade 85 a 45, até 1,5 MB); a App Guimágua grava o GPS no EXIF.
- **Simulação por IA** (App Guimágua): Firebase AI Logic com a Gemini Developer API (`Firebase.ai(GenerativeBackend.googleAI())`, modelo `gemini-3.1-flash-image`). O modelo só é criado quando o comercial pede uma simulação.

## Erros e mensagens

Os erros do Firebase são convertidos em tipos do domínio (`AuthErrorMapper`, `FirestoreErrors`, `StorageErrors`) e mostrados em PT-PT: sem rede, sem permissão (regras), índice em falta, demasiadas tentativas, credenciais inválidas. Os formulários guardam os dados quando a gravação falha (RNF-GLB03).

## Configuração local

`app/google-services.json` (do projeto `guimagua-app`) e `local.properties` ficam fora do Git. A App Guimágua precisa também da base dos emails da equipa (a mesma do backoffice, D-16), definida localmente. Compilação: [`08-operacao/`](../README.md) (fase 5).
