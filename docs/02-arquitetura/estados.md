# Máquinas de estados

Os estados guardados no Firestore e as transições permitidas, com quem as faz. Os valores são guardados em `snake_case` e mostrados em PT-PT (D-07). Abreviaturas: **BO** Backoffice · **AG-T** técnico · **AG-C** comercial · **AC** App Cliente.

## Visita (`appointments.status`)

```mermaid
stateDiagram-v2
    [*] --> scheduled : BO marca (reserva o stock projetado)
    scheduled --> scheduled : BO reagenda
    scheduled --> cancelled : BO cancela (devolve o stock projetado)
    scheduled --> in_progress : AG check-in (no dia, sem outra em curso)
    in_progress --> completed : AG-T fecho atómico (abate o stock) ou AG-C conclui a vistoria
    completed --> [*]
    cancelled --> [*]
```

| Estado | Rótulo | Pode mudar | Onde aparece |
|---|---|---|---|
| `scheduled` | Agendada | Data, hora, colaborador (BO); check-in (AG) | Agenda (BO, AG), próxima visita (AC) |
| `in_progress` | Em curso | Checklist, leituras, produtos, fotografias, anomalias, diagnóstico (AG-T); dados da vistoria e simulação (AG-C) | Agenda e dashboard (BO), "Em serviço" na equipa |
| `completed` | Concluída | Nada | Relatórios (BO), histórico e relatório (AC) |
| `cancelled` | Cancelada | Nada | Agenda (BO), riscada |

**Regras do fecho** (AG, `ClosureRules`): a visita tem de estar em curso; pH, cloro e temperatura obrigatórios e dentro dos intervalos válidos (salinidade opcional); fotografias "Antes" e "Depois"; assinatura do cliente, se estiver presente (o técnico pode desligar "Cliente presente no local"); numa visita de diagnóstico, o diagnóstico registado. A checklist e os produtos não bloqueiam. A vistoria comercial tem as suas regras (`SurveyRules`): em curso, tipo de projeto e foto do local. **P-01 (por publicar):** as regras publicadas ainda deixam técnicos e comerciais mudar visitas que não são suas; a cópia nova só deixa mudar as próprias, não canceladas, para `in_progress` ou `completed`.

## Pedido (`tickets.status`)

```mermaid
stateDiagram-v2
    [*] --> pending : AC, AG-T ou BO cria
    pending --> in_analysis : BO inicia a triagem ou marca uma visita
    in_analysis --> responded : BO responde (mensagem obrigatória), avaria não confirmada, orçamento recusado ou reparação marcada
    responded --> [*]
```

| Estado | Rótulo | SLA |
|---|---|---|
| `pending` | Pendente de triagem | 24 h desde `created_at`: crítico com 6 h ou menos por cumprir (pedido com mais de 18 h), atenção entre 6 e 18 h, regular com mais de 18 h |
| `in_analysis` | Em triagem | Idem |
| `responded` | Respondido | Termina; o cliente vê a resposta |

Só se responde a um pedido em triagem. Cada transição é uma transação que confirma o estado anterior (`pending` para passar a triagem, `in_analysis` para responder): duas pessoas a mudar o mesmo pedido não se sobrepõem.

## Orçamento técnico das avarias (`tickets.quote_status`, D-20)

O diagrama completo e as regras estão em [`../modelo-dados.md`](../modelo-dados.md#tickets-pedidos). Em resumo:

| Estado | Quem o põe | O que falta |
|---|---|---|
| `awaiting_diagnosis` | AC ou AG-T, ao reportar | Visita de diagnóstico |
| `not_confirmed` | AG-T | — (fim; pedido respondido) |
| `awaiting_supplier_prices` | AG-T | Preços do fornecedor (BO) |
| `ready` | AG-T ou BO | Envio ao cliente |
| `sent_to_client` | BO | Decisão do cliente |
| `accepted` / `rejected` | BO | Pagamento / — (fim) |
| `paid` | BO | Marcar a reparação |
| `repair_scheduled` | BO, ao marcar | — (fim; pedido respondido) |

## Conta do cliente (App Cliente)

```mermaid
stateDiagram-v2
    [*] --> SemSessao
    SemSessao --> EmailPorConfirmar : regista-se
    SemSessao --> Resolver : entra
    EmailPorConfirmar --> Resolver : confirma o email
    Resolver --> SemFicha : não há ficha com o uid nem com o email
    Resolver --> Pronto : ficha ligada (ou ligada agora pelo email)
    Resolver --> Recusado : ficha de outra conta, ficha inativa, perfil errado
    SemFicha --> Pronto : completa os dados (cria a ficha)
    Pronto --> SemSessao : termina a sessão
    Recusado --> SemSessao
```

Estes estados não são guardados: são calculados em cada arranque pelo `ResolveSessionUseCase`, a partir do Auth (`emailVerified`), de `users/{uid}` e de `clients` (`user_id`, `email`, `is_active`).

## Conta da equipa (App Guimágua)

```mermaid
stateDiagram-v2
    [*] --> SemSessao
    SemSessao --> Verificar : entra com o username
    Verificar --> Recusado : sem perfil, perfil não permitido, inativo
    Verificar --> MudarPalavraPasse : must_change_password
    Verificar --> Inicio : sessão válida
    MudarPalavraPasse --> Inicio : nova palavra-passe (must_change_password: false)
    Inicio --> SemSessao : termina a sessão
```

O admin desativa (`users.is_active: false`) e reativa contas no backoffice; a App recusa a entrada de uma conta inativa no arranque seguinte.

## Ativo / inativo (soft delete)

Nada se apaga no Firestore: fichas, piscinas, serviços, artigos e colaboradores têm `is_active`.

| Coleção | Inativar faz | Quem |
|---|---|---|
| `clients` | Sai das listas por omissão; o cliente deixa de entrar na App | BO |
| `pools` | Deixa de ter telemetria (o simulador ignora-a) e de aparecer na marcação | BO |
| `services` | Deixa de aparecer na marcação | BO |
| `consumables` | Deixa de aparecer na marcação e no fecho; fica nos relatórios com o nome gravado (D-23) | BO |
| `users` (equipa) | Deixa de entrar na App Guimágua e de aparecer na agenda | BO |

## Valores do sensor (`pool_telemetry`)

| Estado mostrado | Condição |
|---|---|
| Normal | Dentro de `settings/alert_thresholds` |
| Fora dos limiares | Abaixo do mínimo ou acima do máximo (destacado no BO, alerta na AC) |
| Sem dados | `updated_at` há mais de 30 minutos (aviso no BO e na AC) |
| Possível avaria do sensor | A leitura manual do técnico difere do sensor acima da tolerância (BO, aviso na AG) |

## Envio de ficheiros (apps)

| Estado | Significado |
|---|---|
| A enviar | Fotografia comprimida, envio para o Storage em curso |
| Enviada | Caminho gravado no documento |
| Falhou | Sem rede ou recusado pelas regras; botão "Tentar de novo" |

O Storage não tem fila offline: o documento é gravado primeiro, e as fotografias acrescentam-se depois de enviadas.
