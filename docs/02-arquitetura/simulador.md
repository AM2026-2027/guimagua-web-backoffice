# Arquitetura do simulador de telemetria

Enquanto as piscinas não têm sensores, o simulador (repositório `guimagua-simulador`, D-22) escreve valores realistas de pH, cloro, temperatura e salinidade em `pool_telemetry/{pool_id}`, um documento por piscina ativa. O backoffice, a App Cliente e a App Guimágua leem esse documento como se viesse de um sensor.

## Componentes

```mermaid
flowchart LR
    ENV[.env / variáveis] --> CFG[config.js<br/>parseConfig, effectiveInterval]
    SCN[scenarios/forced.json] --> SC[scenarios.js<br/>parseScenarios, applyScenario]
    CFG --> IDX[index.js<br/>ciclo e registos]
    SC --> IDX
    IDX --> SIM[simulator.js<br/>estado de todas as piscinas]
    SIM --> MOD[model.js<br/>água, anomalias, recent]
    IDX --> STORE[firestore.js<br/>createFirestoreStore / createDryRunStore]
    STORE -->|firebase-admin| FS[(Firestore)]
```

| Ficheiro | Responsabilidade | Testes |
|---|---|---|
| `src/config.js` | Lê e valida a configuração; alarga o intervalo para não passar o limite diário de escritas | `test/config.test.js` |
| `src/model.js` | Modelo puro da água e do sensor, com gerador aleatório com semente (resultados reproduzíveis) | `test/model.test.js`, `test/recent.test.js` |
| `src/scenarios.js` | Lê e aplica os cenários forçados | `test/scenarios.test.js` |
| `src/simulator.js` | Mantém o estado de cada piscina; um passo devolve as leituras e os eventos | via `model` |
| `src/firestore.js` | Lê as piscinas ativas, os limiares e o `recent` gravado; escreve a telemetria | — |
| `src/index.js` | Ciclo com `setTimeout`, registos, paragem limpa com SIGTERM/SIGINT | — |

## Ciclo

1. **A cada 60 minutos** (configurável, mínimo 5) relê as piscinas ativas (`pools` com `is_active == true`, só `client_id`, `treatment_type` e `name`) e os limiares (`settings/alert_thresholds`). As piscinas novas começam no valor ideal, as desativadas saem. Para uma piscina nova, lê uma vez o `recent` já gravado, para não o perder depois de reiniciar.
2. **Em cada envio** aplica os cenários forçados ainda não aplicados, avança o modelo e grava um documento por piscina (`set` completo, em batches de 500, com `updated_at` do servidor).
3. Uma falha (por exemplo, sem rede) fica no registo e o envio seguinte tenta de novo.

**Intervalo:** 300 segundos por omissão (288 escritas por piscina e por dia). Com muitas piscinas, o intervalo é alargado para caber em 15 000 escritas por dia (abaixo das 20 000 gratuitas); nunca desce dos 30 segundos.

## Modelo da água

- Cada parâmetro segue um **processo de Ornstein–Uhlenbeck**: tende para o valor ideal (o meio dos limiares) com ruído proporcional a √Δt.
- A **temperatura** segue um ciclo diário pela hora de Lisboa.
- A **salinidade** só existe nas piscinas com `treatment_type: salt`.
- Os valores ficam sempre dentro dos intervalos válidos do dicionário de dados.

## Anomalias

| Tipo | O que acontece | Frequência por omissão |
|---|---|---|
| **Episódio** (`episode`) | A água sai mesmo dos limiares durante 1 a 6 horas (cloro baixo, pH alto ou baixo, temperatura alta) e volta | ~0,43 por piscina e por dia |
| **Pico** (`spike`) | 1 ou 2 envios com um valor extremo | ~0,72 por piscina e por dia |
| **Avaria do sensor** (`fault`) | A água está bem, mas o valor enviado não: `offset` (desvio fixo), `stuck` (valor parado), `drift` (desvio a crescer), durante 12 a 72 horas | ~0,036 por piscina e por dia |

As avarias do sensor são o que o backoffice deteta como "Possíveis avarias de sensores" quando a leitura manual do técnico difere do sensor (D-22).

**Cenários forçados** (`scenarios/forced.json`, relido quando o ficheiro muda): para demonstrações, forçam um episódio, um pico ou uma avaria numa piscina concreta. Cada cenário tem um `id` e só é aplicado uma vez.

## Documento escrito

`pool_telemetry/{pool_id}` com os valores atuais, `recent` (os últimos 10 envios) e `updated_at`. Campos em [`../modelo-dados.md`](../modelo-dados.md).

## Execução

- **Produção:** Docker Compose no miniPC do product owner, ligado 24/7 (`restart: unless-stopped`, D-26). A chave da conta de serviço é montada só para leitura a partir de `./secrets/` (fora do Git).
- **Ensaio:** `DRY_RUN=1` ou `--dry-run` usa piscinas de exemplo e escreve só no terminal; `--once` faz um envio e termina.
- **Segurança:** o SDK de administração não passa pelas regras do Firestore. A conta de serviço é a única do projeto; a chave nunca é lida, mostrada nem enviada para o Git.

Instalação e operação: `README.md` do repositório e [`08-operacao/`](../README.md) (fase 5).
