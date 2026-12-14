# Testes

| Documento | Conteúdo |
|---|---|
| Esta página | Testes automáticos de cada repositório e o que cobrem |
| [`teste-final.md`](teste-final.md) | Guião do teste completo, manual, dos quatro componentes juntos |

## Testes automáticos

| Repositório | Testes | Ferramenta | Corre na CI | Comando |
|---|---|---|---|---|
| App Guimágua | 172 testes unitários em 28 ficheiros | JUnit (JVM) | Sim (`testDebugUnitTest`) | `./gradlew testDebugUnitTest` |
| App Cliente | 76 testes unitários em 16 ficheiros | JUnit (JVM) | Sim | `./gradlew testDebugUnitTest` |
| Simulador | 24 testes em 4 ficheiros | `node --test` | Sim, mais um ensaio `--dry-run --once` e o `docker build` | `npm test` |
| Backoffice | Nenhum | — | Só `lint` e `build` | `npm run lint`, `npm run build` |

Os testes das apps cobrem a camada `domain` (regras e casos de uso, com repositórios falsos) e o mapeamento dos documentos do Firestore. Não há testes instrumentados (`androidTest`) nem de interface: os ecrãs, as regras de segurança e a ligação ao Firebase verificam-se no teste final. As classes de cada app estão listadas em [`../05-app-cliente/`](../05-app-cliente/README.md#testes-unitários) e [`../06-app-guimagua/`](../06-app-guimagua/README.md#testes-unitários); as de cada requisito, em [`../01-requisitos/rastreabilidade.md`](../01-requisitos/rastreabilidade.md).

**Verificações estáticas:**
- Apps: `scripts/check-layers.sh` falha se o Firebase for importado fora de `data/` e `core/di/`, se a `ui/` importar `data/` ou se o `domain/` importar Android ou Firebase; lint do Android.
- Backoffice: ESLint (0 erros e 0 avisos); a regra de que só `src/services/` importa `firebase/*` confirma-se com `grep` antes de cada PR (AGENTS.md, secção 7).

## O que não tem teste automático

| Área | Como se verifica |
|---|---|
| Regras de segurança do Firestore e do Storage | Simulador de regras da consola e secção 11 do teste final |
| Backoffice (todos os módulos) | Teste final, secções 1, 3, 5, 6 e 9 |
| Fluxos entre componentes (agenda → app → relatórios) | Teste final |
| Simulação por IA | Teste final, secção 7 (gasta orçamento: poucas gerações) |
| Funcionamento sem rede | Teste final, secção 10 |

## Antes de cada entrega

1. CI verde na `main` dos quatro repositórios.
2. Teste final completo, com os resultados anotados.
3. Os problemas encontrados registados como pendentes em [`../decisoes.md`](../decisoes.md) ou corrigidos por PR.
