# App Guimágua (técnicos e comerciais)

**Repositório:** `guimagua-app-interna` · **Pacote:** `pt.guimagua.interna` · **Perfis:** `technician`, `commercial` · **Requisitos:** RF-TEC01 a RF-TEC04, RNF-TEC01, RNF-TEC02, RF-COM01 a RF-COM03, RNF-COM01, RNF-GLB01 · **Decisões:** D-10, D-16, D-17, D-18, D-20, D-21, D-22, D-23 · **PR:** #6, #9 a #19 · **Testes:** 172 testes unitários em 28 ficheiros

A app de trabalho no terreno. Antes chamava-se "App Empresa" (técnico) e "App Comercial"; passou a uma só app com as abas conforme o perfil (D-18). A arquitetura está em [`../02-arquitetura/apps-android.md`](../02-arquitetura/apps-android.md).

**Protótipos** (Figma da 1.ª fase, [`prototipos/tecnico/`](prototipos/tecnico/)): `agenda-do-dia.png`, `execucao-servico-checkin.png`, `registo-consumiveis.png`, `finalizacao-evidencias.png`. A vistoria comercial não tinha protótipo.

## Conta

| Ecrã | O que faz |
|---|---|
| **Entrar** | "Nome de utilizador" (ex.: `primeiro.ultimo`) e palavra-passe. O email da conta é derivado do username (D-16). "Esqueceu-se da palavra-passe? Peça ao administrador para a repor." |
| **Nova palavra-passe** | No primeiro acesso (`must_change_password`): nova palavra-passe com pelo menos uma letra e um número, e a confirmação |
| **Perfil** | Nome, nome de utilizador, perfil; "Terminar sessão" |

Entra quem tem `users/{uid}` com o perfil `technician` ou `commercial` e `is_active: true` (D-18). O técnico vê **Serviços do dia** e **Perfil**; o comercial vê **Vistorias** e **Perfil**.

## Técnico

### Serviços do dia (RF-TEC01)

"Olá, <nome>", o dia e a semana, a percentagem concluída e o resumo (concluídas, em curso, pendentes). Setas para mudar de dia. O **roteiro cronológico** mostra cada visita com a hora, o cliente, a morada, o serviço e o volume da piscina, com **"Abrir no Waze / Maps"** e **"Telefonar a <cliente>"**. A agenda está subscrita em tempo real e, sem rede, mostra os dados guardados ("Sem ligação: a mostrar os dados guardados no dispositivo.").

### Intervenção (RF-TEC01 a RF-TEC04)

| Secção | O que faz |
|---|---|
| **Check-in** | Só no dia da visita, só se estiver agendada e sem outra em curso. Passa a visita a "Em curso" e regista a hora. Não confirma a localização |
| **Checklist de tarefas** | Os passos do serviço, com o progresso. Não é obrigatória para concluir |
| **Leituras da água** | pH, cloro, temperatura (obrigatórias) e salinidade (opcional), validadas pelos intervalos do dicionário de dados. Mostra a última leitura da piscina e compara com o sensor: "Diferente do sensor (…). Confirme a leitura: se estiver certa, o sensor pode estar avariado." (D-22) |
| **Notas** | Notas do técnico para o relatório (até 500 caracteres), guardadas automaticamente |
| **Produtos aplicados** | Pesquisa no inventário, "Adicionar rápido" dos produtos previstos no serviço, quantidades; mostra o stock em armazém e avisa se não chega. O stock só é abatido ao concluir |
| **Evidência técnica** | Fotos "Antes" e "Depois" (obrigatórias) e até 4 extra (casa das máquinas, filtros…), comprimidas e com o GPS nos metadados; "A enviar…", "Enviada", "Tentar de novo" |
| **Anomalias** | "Reportar anomalia": equipamento, descrição (10 a 1000 caracteres), urgência (Baixa, Normal, Alta), até 3 fotografias; até 5 por visita. Junta-se ao pedido de avaria da piscina à espera de diagnóstico, ou cria um (D-20). Mostra o estado do pedido |
| **Diagnóstico da avaria** | Só nas visitas de diagnóstico (marcadas a partir de um pedido de avaria) e depois do check-in: "A avaria confirma-se?"; o diagnóstico (10 a 1000 caracteres); o **orçamento para o cliente**, com até 30 linhas: peça do inventário, serviço tabelado, mão de obra (descrição e valor, > 0 e ≤ 100 000 €) e artigo sem preço (o backoffice pede o preço ao fornecedor). Descrições de 5 a 500 caracteres; quantidades até 999 |
| **Validação e assinatura** | "Cliente presente no local" (ligado por omissão): o cliente assina com o dedo (uma assinatura demasiado curta é recusada). Desligado: conclui sem assinatura |
| **Concluir intervenção** | Mostra o que falta (visita fora de curso, leituras, foto Antes ou Depois, assinatura, diagnóstico). Com tudo, mostra o resumo e conclui num só `WriteBatch` (RNF-TEC02) |

**O fecho grava** a visita como concluída (com as leituras, a checklist, as notas, os produtos com o nome, a unidade e o preço do momento, D-23), uma `pool_readings` com a origem `manual` e o resultado da comparação com o sensor (`telemetry_check`: estado, parâmetros diferentes, valores do sensor e tolerâncias usadas, D-22), e por cada produto o abate do stock físico e o acerto do projetado (`increment`) e um movimento em `stock_movements` com a origem `appointment`.

**Sem rede** (RNF-TEC01): a agenda, a visita e o catálogo abrem a partir da cache. O check-in, a checklist, as leituras, as notas, os produtos, as anomalias, o diagnóstico e o fecho ficam em fila e sincronizam sozinhos. As fotografias e a assinatura precisam de rede ("Tentar de novo").

## Comercial

### Vistorias (RF-COM01)

A agenda do comercial: as vistorias comerciais marcadas no backoffice, com as mesmas ações de mapa e telefone.

### Vistoria (RF-COM02, RF-COM03)

| Secção | O que faz |
|---|---|
| **Iniciar vistoria** | Só no dia da visita e sem outra em curso; passa a "Em curso" |
| **Tipo de projeto** | Obra nova, Remodelação, Cliente angariado (obrigatório) |
| **Checklist** | A checklist estrutural do serviço de vistoria |
| **Foto do local** | Uma foto do espaço inteiro (substituível), obrigatória para concluir |
| **Piscina pretendida** | Forma (Retangular, Livre, Com escada romana), comprimento e largura (1 a 50 m), o que o cliente pretende (até 2000 caracteres) |
| **Simulação da piscina** | "Gerar simulação": a IA (Firebase AI Logic, Gemini) desenha a piscina pretendida na foto do local; até 5 por vistoria; comparação "Antes / Simulação", ecrã inteiro, "Guardar esta simulação". Precisa de rede (D-21) |
| **Concluir vistoria** | Exige estar em curso, o tipo de projeto e a foto do local; a simulação é opcional |

O backoffice mostra a vistoria em Relatórios › Ver detalhe.

## Dados

| Ecrã | Lê | Escreve |
|---|---|---|
| Sessão | `users/{uid}` | `users/{uid}.must_change_password` |
| Agenda | `appointments where tech_id, date no dia orderBy date` (tempo real), `clients`, `pools`, `services` | — |
| Intervenção | `appointments/{id}` (tempo real), `services`, `consumables`, `pools`, última `pool_readings`, `pool_telemetry/{pool}`, `settings/alert_thresholds`, `tickets` (avaria aberta) | `appointments/{id}`, `tickets`, `pool_readings`, `consumables`, `stock_movements`; Storage `appointments/{id}/photos/*`, `tickets/{id}/anomaly_*.jpg` |
| Vistoria | `appointments/{id}` | `appointments/{id}.survey`, `photo_paths`; Storage `appointments/{id}/survey/site.jpg`, `simulation.jpg` |

## Testes unitários

| Área | Classes |
|---|---|
| Sessão e conta | `AccessDecisionTest`, `ResolveSessionUseCaseTest`, `SignInUseCaseTest`, `StaffCredentialsTest`, `ChangePasswordUseCaseTest`, `PasswordRulesTest`, `HomeTabsTest` |
| Agenda | `AgendaRulesTest`, `ObserveDayAgendaUseCaseTest`, `LisbonTimeTest` |
| Intervenção | `InterventionRulesTest`, `StartInterventionUseCaseTest`, `ObserveInterventionUseCaseTest`, `ReadingRulesTest`, `SensorCheckRulesTest`, `ConsumableUsageRulesTest`, `PhotoRulesTest`, `GpsExifTest`, `ClosureRulesTest`, `CompleteInterventionUseCaseTest` |
| Anomalias e diagnóstico | `AnomalyRulesTest`, `ReportAnomalyUseCaseTest`, `DiagnosisRulesTest`, `RegisterDiagnosisUseCaseTest` |
| Vistoria | `SurveyRulesTest`, `SurveyUseCasesTest` |
| Dados | `DtoMappingTest`, `EnumMappingTest` |

## Limitações

- **Sem notificações** de visitas novas ou alteradas (RF-GLB01, D-17 por fazer).
- O check-in não confirma que o técnico está na morada (a localização só fica nas fotografias).
- Não há stock por viatura.
- O fecho não atualiza os equipamentos da piscina (US08).
- **P-01 (por publicar):** as regras atuais ainda deixam técnicos e comerciais alterar visitas que não são suas. A cópia nova limita-os às suas visitas e aos campos que a app grava, e recusa alterações numa visita cancelada, como o comentário em `StartInterventionUseCase` já dizia.
- **App Check (P-02):** instalado no arranque (`GuimaguaApp` → `core/di/AppCheckSetup`). Debug usa o fornecedor de depuração e release o Play Integrity. Só protege o AI Logic depois de o product owner ativar a obrigatoriedade na consola ([`../08-operacao/`](../08-operacao/README.md#app-check-p-02)).
- Distribuída como APK de depuração (D-26).
