# App Cliente

**Repositório:** `guimagua-app-cliente` · **Pacote:** `pt.guimagua.cliente` · **Perfil:** `client` · **Requisitos:** RF-CLI01, RF-CLI02, RF-CLI03, RNF-CLI01, RNF-GLB01, RNF-GLB03, RNF-COM01 · **Decisões:** D-08, D-17, D-19, D-20, D-22, D-23, D-24, D-25 · **PR:** #6, #10, #11, #12, #13, #14 · **Testes:** 76 testes unitários em 16 ficheiros

A app dos donos das piscinas: o estado da água, os pedidos à Guimágua e os relatórios das visitas. A arquitetura está em [`../02-arquitetura/apps-android.md`](../02-arquitetura/apps-android.md).

**Protótipos** (Figma da 1.ª fase, [`prototipos/`](prototipos/)): `dashboard-a-minha-piscina.png`, `pedido-avaria-orcamento-01/02.png`, `historico-e-faturacao.png`, `alerta-acao-corretiva.png`, `agendamento-manutencao-01/02.png`. O checkout (`checkout-compra-rapida-*`) e a venda de produtos no alerta (`83-alerta-de-acao-corretiva-upsell.png`) ficaram fora (D-19). A marcação pelo cliente também ficou fora: o cliente faz um pedido e o backoffice marca.

## Conta

| Ecrã | O que faz |
|---|---|
| **Entrar** | Email e palavra-passe; "Esqueceu-se da palavra-passe?" envia o email de reposição (a mensagem não diz se a conta existe) |
| **Criar conta** | Email e palavra-passe (mínimo de 8 caracteres, com pelo menos uma letra e um número). "Se já é cliente da Guimágua, use o email que nos deu: a sua ficha fica ligada à conta." |
| **Confirme o seu email** | Envia o link de confirmação; "Já confirmei" verifica, "Reenviar email" envia outro |
| **Os seus dados** | Só para quem ainda não tem ficha: nome, telefone, morada, código postal, localidade, NIF. Cria a ficha com o número de cliente seguinte |

**Ligação à ficha do backoffice** (D-08, D-25): depois de o email estar confirmado, a app procura a ficha com o `user_id` da conta e, se não houver, a ficha com o mesmo email. Se essa ficha ainda não tem conta, liga-a. Se já tem outra conta, recusa a entrada. A ligação nunca é feita pelo telefone. Uma ficha desativada no backoffice não entra.

## Separadores

### Início (RF-CLI01)

- "Olá, <nome>" e o seletor das piscinas (quando há mais do que uma).
- **Estado da água:** pH, cloro, temperatura e salinidade (só nas piscinas com sal), em tempo real a partir de `pool_telemetry`, com a idade do último envio ("Sensor · há 3 min"). Cada valor mostra se está dentro ou fora dos limiares do backoffice (`settings/alert_thresholds`), e cada valor fora gera um cartão de alerta ("pH está alto (7,9). O ideal é entre 7,2 e 7,6. A Guimágua acompanha estes valores e vai tratar do assunto.").
- Sem envios há mais de 30 minutos: "Sem dados novos … Os valores podem estar desatualizados." Piscina sem telemetria: "Esta piscina ainda não envia dados."
- **Próxima visita:** data, hora e técnico da próxima visita agendada dessa piscina.

### Serviços (RF-CLI02)

- **"Os meus pedidos":** os pedidos do cliente, do mais recente para o mais antigo, por páginas, com o tipo, o estado, as avarias (nas avarias) e a "Resposta da Guimágua".
- **Novo pedido:**

| Campo | Regra |
|---|---|
| Tipo de pedido | Avaria (um técnico vai fazer o diagnóstico), Orçamento de remodelação (a equipa comercial contacta), Visita técnica (limpeza, afinações, dúvidas) |
| Piscina | Uma das piscinas ativas |
| Equipamento | Opcional (nas avarias) |
| Descrição | 10 a 1000 caracteres |
| Urgente | Prioridade alta |
| Fotografias | Até 3, da câmara ou da galeria, comprimidas até 1,5 MB |

Uma **avaria** junta-se ao pedido de avaria ainda à espera de diagnóstico dessa piscina, se existir (D-20). O pedido é gravado primeiro e as fotografias depois; se alguma falhar, aparece "Pedido enviado. Faltam fotografias por enviar." com a opção de as reenviar.

### Piscinas (RF-CLI03)

- **"Histórico de visitas e relatórios":** as visitas concluídas da piscina (sem as vistorias comerciais), 20 de cada vez, com "Ver visitas mais antigas".
- **Relatório da intervenção:** dados da intervenção (data, início no local, conclusão, serviço, técnico), leituras físico-químicas, checklist (feita / não feita), "Produtos, serviços e valores" com o preço unitário e o total com IVA (D-23; numa reparação, os valores do orçamento aceite), notas do técnico e fotografias (Antes, Depois, extra, assinatura).
- **"Guardar PDF"** e **"Partilhar"**: o PDF é gerado no telemóvel (`PdfDocument`, D-24). "Guardar" deixa escolher onde fica; "Partilhar" abre a folha de partilha do Android.

### Perfil

As piscinas ativas, os "Dados pessoais e de faturação" (editáveis: nome, telefone, morada, código postal, localidade, NIF), a versão da app e "Terminar sessão".

## Dados

| Ecrã | Lê | Escreve |
|---|---|---|
| Conta | `users/{uid}`, `clients` por `user_id` ou `email` | `users/{uid}` (`role: client`), `clients` (ligação ou ficha nova, com o contador em `settings/counters`) |
| Início | `pools where client_id`, `pool_telemetry/{pool}` (tempo real), `settings/alert_thresholds`, `appointments where client_id orderBy date` | — |
| Serviços | `tickets where client_id orderBy created_at desc` (por páginas); avaria aberta da piscina (`client_id`, `pool_id`, `category == breakdown`, `quote_status == awaiting_diagnosis`) | `tickets`, `tickets/{id}/photo_*.jpg` no Storage |
| Piscinas | `appointments where client_id, pool_id, status == completed orderBy date desc limit 20`, `pool_readings`, fotografias (`getBytes`, até 2 MB) | — |
| Perfil | `clients/{id}`, `pools` | `clients/{id}` (dados pessoais e `name_lower`) |

As regras do Firestore só deixam o cliente ler a própria ficha, piscinas, visitas, leituras, telemetria e pedidos ([`../03-dados/regras-firestore.md`](../03-dados/regras-firestore.md)).

## Testes unitários

| Área | Classes |
|---|---|
| Conta e sessão | `AccountUseCasesTest`, `ResolveSessionUseCaseTest`, `SessionRulesTest`, `UserRoleTest`, `ClientRulesTest`, `BillingFormTest` |
| Água e telemetria | `WaterRulesTest`, `LoadPoolsUseCaseTest`, `PoolsUiStateTest`, `RecentParsingTest` |
| Pedidos | `RequestRulesTest`, `SubmitRequestUseCaseTest` |
| Relatórios | `ReportRulesTest`, `LoadReportUseCaseTest` |
| Outros | `LisbonTimeTest`, `ProjectSetupTest` |

## Limitações

- **Sem notificações** (RF-GLB01): os alertas da água só se veem com a app aberta.
- **Sem funcionalidades RGPD** na app (consentimento, exportação, eliminação da conta) (RNF-CLI01).
- O cliente não aceita nem recusa orçamentos na app: responde à Guimágua por telefone ou email (D-20).
- Distribuída como APK de depuração (D-26).
