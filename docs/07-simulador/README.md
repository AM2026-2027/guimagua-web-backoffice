# Simulador de telemetria

**Repositório:** `guimagua-simulador` · **Decisões:** D-22, D-26 · **PR:** #1, #2 · **Testes:** 24 testes (`node --test`) em 4 ficheiros

Enquanto as piscinas não têm sensores, o simulador escreve a cada 5 minutos valores realistas de pH, cloro, temperatura e salinidade de cada piscina ativa em `pool_telemetry/{pool_id}`. Para o resto do sistema é como se fosse o sensor. O modelo e o ciclo estão explicados em [`../02-arquitetura/simulador.md`](../02-arquitetura/simulador.md).

## Quem usa a telemetria

| Onde | O quê |
|---|---|
| Backoffice › Dashboard | "Sensores em tempo real" (com a etiqueta "Sensor (simulado)") e "Possíveis avarias de sensores" |
| Backoffice › Clientes | Atividade de cada piscina, com os valores atuais do sensor |
| App Cliente › Início | Estado da água em tempo real e alertas |
| App Guimágua › Intervenção | Comparação das leituras do técnico com o sensor, gravada em `pool_readings.telemetry_check` |

## Configuração (`.env`, a partir de `.env.example`)

| Variável | Omissão | Significado |
|---|---|---|
| `INTERVAL_SECONDS` | 300 | Segundos entre envios (mínimo 30) |
| `POOLS_REFRESH_MINUTES` | 60 | Minutos entre releituras das piscinas ativas e dos limiares (mínimo 5) |
| `MAX_WRITES_PER_DAY` | 15000 | Teto de escritas por dia; com muitas piscinas, o intervalo alarga (quota gratuita: 20 000) |
| `EPISODES_PER_POOL_DAY` | 0,43 | Episódios de água fora dos limiares, por piscina e por dia |
| `SPIKES_PER_POOL_DAY` | 0,72 | Picos de 1 ou 2 envios |
| `FAULTS_PER_POOL_DAY` | 0,036 | Avarias do sensor (12 a 72 horas) |
| `DRY_RUN` | false | `true`: só mostra no terminal, sem escrever (não precisa da chave) |
| `FIREBASE_PROJECT_ID` | da chave | Projeto Firebase |
| `GOOGLE_APPLICATION_CREDENTIALS` | (Docker: `/run/secrets/service-account.json`) | Caminho da chave da conta de serviço |
| `SCENARIOS_FILE` | `./scenarios/forced.json` | Ficheiro dos cenários forçados |

Com 288 escritas por piscina e por dia, os 15 000 chegam para 52 piscinas a 5 minutos. A partir daí, o intervalo alarga sozinho e o registo avisa.

## Comandos

| Objetivo | Comando (na pasta do repositório) |
|---|---|
| Testes | `npm test` |
| Ensaio sem Firestore | `npm run dry-run` (ou `node src/index.js --dry-run --once`) |
| Arrancar no miniPC | `docker compose up -d --build` |
| Ver os registos | `docker compose logs -f simulador` |
| Parar | `docker compose down` |

O contentor reinicia sozinho (`restart: unless-stopped`), também depois de o miniPC reiniciar, se o Docker arrancar com o sistema.

**Chave da conta de serviço:** fica em `secrets/service-account.json`, montada só para leitura. Não vai para o Git e nunca se mostra nem se cola em lado nenhum. Criar e renovar a chave: ver o `README.md` do repositório.

## Cenários forçados (demonstrações)

Para mostrar um alerta ou uma avaria do sensor sem esperar pelo acaso, acrescenta-se uma entrada a `scenarios/forced.json` (exemplo em `scenarios/example.json`). O ficheiro é relido quando muda; cada cenário aplica-se uma só vez, pelo `id`.

```json
[
  { "id": "demo-ph-alto", "pool_id": "<id da piscina>", "type": "episode", "metric": "ph", "direction": "up", "hours": 1 },
  { "id": "demo-sensor", "pool_id": "<id da piscina>", "type": "fault", "metric": "chlorine", "kind": "offset", "direction": "up", "hours": 2 }
]
```

| Campo | Valores |
|---|---|
| `type` | `episode` (a água sai dos limiares), `spike` (pico de 1 ou 2 envios; aceita `samples`), `fault` (avaria do sensor) |
| `metric` | `ph`, `chlorine`, `temperature`, `salinity` |
| `kind` (só `fault`) | `offset`, `stuck`, `drift` |
| `direction` | `up` ou `down` |
| `hours` | Duração (episódios e avarias) |

Um cenário para uma piscina inativa fica à espera e o registo diz porquê.

**Demonstração da comparação com o sensor:** forçar uma avaria `offset` de 2 horas numa piscina com uma visita marcada. Na App Guimágua, introduzir a leitura real: aparece "Diferente do sensor". Depois do fecho, a leitura aparece no backoffice em "Possíveis avarias de sensores".

## Registos

Cada linha começa pela hora (UTC). Ao reler as piscinas: "N piscina(s) ativa(s); envio a cada 300 s." (e um aviso se o intervalo foi alargado). Em cada envio: os cenários aplicados ou à espera, os eventos que começaram em cada piscina e "Envio concluído: N piscina(s)". Os erros de configuração param o arranque. Uma falha de rede aparece como "Erro no envio: …" e o envio seguinte tenta de novo.

## Testes

| Ficheiro | Testes | O que cobre |
|---|---|---|
| `test/config.test.js` | 5 | Leitura e validação das variáveis, alargamento do intervalo |
| `test/model.test.js` | 12 | Limites dos valores, episódios, picos, avarias, salinidade só em piscinas com sal, reprodutibilidade |
| `test/recent.test.js` | 4 | Lista `recent` dos últimos envios |
| `test/scenarios.test.js` | 3 | Leitura e aplicação dos cenários |

## Limitações

- Corre numa só máquina (o miniPC): se estiver desligada, a telemetria para e as apps mostram "Sem dados".
- Os valores são simulados: servem para demonstrar o sistema, não para tratar piscinas reais.
- Quando houver sensores reais, escrevem no mesmo documento com o mesmo formato, e o simulador desliga-se para essas piscinas.
