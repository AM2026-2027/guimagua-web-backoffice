# Regras de segurança do Cloud Firestore

As regras decidem **quem** pode ler e escrever cada documento. São a única proteção dos dados: as três aplicações falam diretamente com o Firestore, sem servidor intermédio (não há Cloud Functions, D-14).

- **Quem publica:** só o product owner, na consola do Firebase (D-13). Nenhum PR, agente ou comando `firebase deploy` publica regras.
- **Texto completo:** [`regras/firestore.rules.txt`](regras/firestore.rules.txt), a versão entregue ao product owner a 14/12/2026. Se a consola tiver outra versão, prevalece a da consola e a cópia deve ser atualizada.
- **Escritas do simulador:** o simulador usa o SDK de administração com uma conta de serviço, que **não passa pelas regras** (D-22).

## Como o perfil é obtido

O perfil vem do documento `users/{uid}` de quem faz o pedido, não de Custom Claims (D-08, D-18):

| Função | Verdadeira quando |
|---|---|
| `isAuthenticated()` | Há sessão iniciada |
| `hasRole(r)` | Existe `users/{uid}`, o `role` é `r` (aceita também os valores antigos `tecnico` e `cliente`) e a conta não está desativada (`is_active` diferente de `false`) |
| `isAdmin()`, `isTechnician()`, `isCommercial()`, `isClient()` | `hasRole` com o perfil respetivo |
| `hasVerifiedEmail(email)` | O email da sessão está confirmado e é igual a `email` |
| `isOwnClient(clientId)` | A ficha `clients/{clientId}` tem `user_id` igual ao `uid` da sessão |
| `isAssignedTo(appointmentId)` | A visita `appointments/{appointmentId}` tem `tech_id` igual ao `uid` da sessão |

Cada `get()` ou `exists()` nas regras conta como uma leitura de documento (ver [`quotas-custos.md`](quotas-custos.md)).

## Matriz de acessos

Legenda: **L** ler · **C** criar · **A** atualizar · **—** sem acesso. "Próprio" = documentos ligados à conta.

| Coleção | Admin (backoffice) | Técnico | Comercial | Cliente |
|---|---|---|---|---|
| `users` | L C A (todos) | L A do próprio (só `must_change_password` → `false`) | Igual ao técnico | C do próprio (perfil `client`); L do próprio |
| `clients` | L C A | L | L | L, C e A da própria ficha (ver abaixo) |
| `pools` | L C A | L | L | L das piscinas da própria ficha |
| `pool_telemetry` | L | L | L | L das piscinas da própria ficha |
| `services` | L C A | L | L | — |
| `consumables` | L C A | L; A só de `stock_quantity`, `projected_stock`, `updated_at` | L | — |
| `stock_movements` | L C A | L C | L | — |
| `appointments` | L C A | L (todas); A só das suas, não canceladas, campos da app (P-01) | Igual ao técnico (vistorias) | L das visitas da própria ficha |
| `pool_readings` | L C A | L C | — | L das piscinas da própria ficha |
| `tickets` | L C A | Avarias: L C A (limitado, ver abaixo) | — (P-05) | L C A dos próprios (limitado) |
| `settings` | L C A | L | L | L; A do contador de clientes (+1) |

Ninguém apaga documentos a partir das aplicações, exceto o admin (as regras permitem-lho, mas o backoffice nunca apaga: usa `is_active: false`).

## Bloco a bloco

### `users/{userId}`

- **Criar:** só o próprio, só com os campos `email`, `name`, `phone`, `role`, `is_active`, `created_at`, `updated_at`; `role` tem de ser `client`, `is_active` `true`, o email igual ao da sessão e os timestamps iguais a `request.time`. É assim que a App Cliente cria o perfil no registo (D-08). As contas da equipa são criadas pelo admin (instância secundária do Auth, D-16), que escreve o documento com a sua própria sessão.
- **Ler:** o próprio; o admin lê todos.
- **Atualizar:** o admin; o próprio só pode pôr `must_change_password` a `false` e mudar o `updated_at` (D-16). Sem o `updated_at` na lista, a App Guimágua voltaria a pedir a palavra-passe em cada início de sessão.

### `clients/{clientId}`

- O cliente lê a ficha com o seu `user_id` **ou** a ficha com o seu email, depois de o confirmar (para a encontrar antes de a ligar).
- **Ligar:** o cliente com email confirmado preenche o `user_id` (com o seu `uid`) de uma ficha com o mesmo email e ainda sem conta; só pode mudar `user_id` e `updated_at`.
- **Criar:** o cliente cria a ficha só com os campos previstos, com o seu `user_id`, o seu email confirmado e `is_active: true`. O `client_number` tem de ser igual ao contador `settings/counters` **depois** da transação (`getAfter`), o que obriga a criar a ficha e incrementar o contador na mesma transação. Se ainda não houver contador, a ficha nasce sem número.
- **Editar:** o cliente só muda os dados de faturação (`name`, `name_lower`, `phone`, `address`, `postal_code`, `city`, `nif`, `updated_at`) da própria ficha. Não muda o email, o número, o `user_id` nem o estado.
- Técnicos e comerciais leem todas as fichas (a agenda mostra o cliente de cada visita).

### `pools/{poolId}` e `pool_telemetry/{poolId}`

- O cliente lê as piscinas cuja ficha (`client_id`) está ligada à sua conta.
- Em `pool_telemetry`, um documento ainda inexistente (`resource == null`) também pode ser "lido": a App Cliente subscreve as piscinas antes de o simulador lhes ter enviado dados, e sem esta exceção a subscrição falhava.
- A primeira linha de `pools` (`resource.data.client_id == request.auth.uid`) é do modelo antigo, em que `client_id` era o `uid`; hoje nunca é verdadeira e não faz mal.

### `consumables/{itemId}`

O técnico só pode mudar o stock físico e o projetado (e o `updated_at`), no fecho atómico da intervenção (D-10). Preços, nomes e o resto só o admin.

### `services/{serviceId}` e `settings/{settingId}`

Lidos por toda a equipa (e `settings` por qualquer conta autenticada: as apps precisam dos limiares). Só o admin escreve, com uma exceção: a App Cliente pode somar exatamente 1 a `settings/counters.last_client_number`.

### `appointments/{appointmentId}`

- O cliente lê as visitas da própria ficha (próxima visita e histórico de relatórios, RF-CLI03). A primeira linha (`client_id == uid`) é do modelo antigo, como em `pools`.
- Técnicos e comerciais leem **todas** as visitas (a agenda filtra por `tech_id`; o histórico da piscina mostra visitas de outros).
- Só **alteram** (P-01, por publicar) uma visita:
  - atribuída a si (`tech_id` igual ao `uid`);
  - que não esteja cancelada (um check-in feito sem rede numa visita entretanto cancelada é recusado quando sincroniza);
  - mudando só os campos que a App Guimágua grava: `status`, `checkin_timestamp`, `checkout_timestamp`, `checklist_results`, `tech_notes`, `consumables_used`, `photo_paths`, `signature_path`, `anomaly_reported`, `survey` e `updated_at`;
  - e, se mudar o estado, só para `in_progress` ou `completed`.
- Não criam nem apagam visitas; a data, o técnico, o serviço e o cliente só mudam no backoffice.

### `pool_readings/{readingId}`

- O técnico cria (no fecho) e lê leituras.
- O cliente lê as leituras das piscinas da própria ficha (relatório, RF-CLI03). A regra lê a piscina para saber o `client_id`: são 2 leituras extra por documento lido.
- A regra não confirma que `tech_id` é o `uid` de quem escreve (a App grava-o corretamente); é uma melhoria possível.

### `tickets/{ticketId}`

**Cliente (RF-CLI02):**
- lê os pedidos da própria ficha;
- cria pedidos `pending` da própria ficha, de uma categoria válida, para uma piscina dessa ficha;
- junta avarias a um pedido de avaria aberto e à espera de diagnóstico da própria ficha, mudando só `anomalies`, `photo_paths`, `description`, `priority` e `updated_at` (agrupamento da D-20).

**Técnico (RF-TEC04, D-20), só pedidos `breakdown`:**
- lê todos os pedidos de avaria (as regras não conseguem limitar às piscinas da agenda de cada técnico);
- cria um pedido `pending`, `awaiting_diagnosis`, com `reported_by` igual ao seu `uid`, sem diagnóstico nem orçamento, a partir de uma visita **sua** e **em curso** (`source_appointment_id`);
- junta avarias a um pedido aberto, com os mesmos campos do cliente;
- regista o diagnóstico e o orçamento (`diagnosis`, `quote_items`, `quote_status`, `updated_at`) numa visita sua, passando de `awaiting_diagnosis` para `not_confirmed`, `ready` ou `awaiting_supplier_prices`. Quando a avaria não se confirma, pode também fechar o pedido (`status: responded`, `response_message`, `responded_at`).

**Comercial:** sem acesso (P-05, por publicar). A App Guimágua do comercial não usa pedidos, e a D-20 reserva o orçamento técnico ao técnico e ao backoffice.

**Admin:** tudo (triagem, preços do fornecedor, envio, decisão, pagamento e reparação).

### `stock_movements/{movementId}`

Técnico e admin criam movimentos (o técnico no fecho da intervenção). Só o admin altera ou apaga.

## Índices e Storage

- Os índices compostos que as consultas exigem estão em [`indices.md`](indices.md).
- As regras do Storage estão em [`regras-storage.md`](regras-storage.md).

## Como testar uma alteração às regras

1. **Emulador** ([`regras/teste-emulador/`](regras/teste-emulador/)): 28 casos que correm contra [`regras/firestore.rules.txt`](regras/firestore.rules.txt), com os fluxos reais da App Guimágua (check-in, checklist, notas, fotografias, assinatura, fecho em lote, reporte de avaria, vistoria) e os casos que têm de falhar (visita de outro técnico, mudar o técnico ou a data, cancelar, visita cancelada, comercial nos pedidos). Precisa de Java 21 e Node. Corre-se numa cópia fora do repositório, para não instalar dependências no projeto (o teste lê `../firestore.rules.txt`, por isso as regras ficam na pasta acima):
   ```powershell
   Copy-Item -Recurse docs\03-dados\regras\teste-emulador $env:TEMP\teste-regras; Copy-Item docs\03-dados\regras\firestore.rules.txt $env:TEMP\; Set-Location $env:TEMP\teste-regras; npm install; npm test
   ```
   O resultado esperado é "TODOS OK". As mesmas verificações contra as regras anteriores falham em 9 casos, que são as aberturas da P-01 e da P-05.
2. Na consola do Firebase → Firestore → Regras, o **Rules Playground** serve para confirmar um caso com dados reais.
3. Publicar e repetir os fluxos nas aplicações (guião em [`../09-testes/teste-final.md`](../09-testes/teste-final.md)).
4. Atualizar [`regras/firestore.rules.txt`](regras/firestore.rules.txt) com o texto publicado e acrescentar os casos novos ao teste.
