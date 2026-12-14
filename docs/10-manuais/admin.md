# Manual do administrador (Backoffice)

O backoffice é onde o escritório gere a Guimágua. Abre-se no browser, de preferência num computador: https://guimagua-app.web.app. Só a conta de administrador entra.

O detalhe de cada ecrã (regras, limites, dados gravados) está em [`../04-backoffice/`](../04-backoffice/README.md).

## Entrar e sair

1. Escrever o email e a palavra-passe da conta de administrador e carregar em "Entrar".
2. "Lembrar sessão neste posto" mantém a sessão aberta neste browser; num computador partilhado, desligar.
3. "Esqueceu-se da palavra-passe?" envia um email com o link para escolher outra.
4. Para sair: "Terminar sessão", no canto superior direito (pede confirmação).

## O dia a dia

| Quando | O quê | Onde |
|---|---|---|
| De manhã | Ver as visitas do dia, os pedidos por tratar, os alertas da água e o stock crítico | Dashboard |
| Ao longo do dia | Tratar os pedidos novos (os mais urgentes primeiro) | Pedidos & Orçamentos |
| Quando entra um pedido ou um cliente liga | Marcar a visita | Agenda |
| No fim do dia | Ver as intervenções concluídas e os relatórios | Relatórios & Histórico |

## Preparar o sistema (uma vez)

1. **Limiares de alerta** (Dashboard › "Configurar limiares"): o intervalo ideal de pH, cloro e temperatura; as tolerâncias da comparação com o sensor. Os alertas do dashboard e da App Cliente usam estes valores.
2. **Inventário** ("Novo artigo"): os produtos e peças, com a unidade, o stock inicial e o stock mínimo. O SKU é gerado pela categoria.
3. **Serviços** ("Novo serviço"): cada tipo de visita (manutenção, reparação, vistoria comercial), a duração, o preço com IVA, a checklist (pela ordem) e os produtos previstos.
4. **Equipa** ("Novo colaborador"): técnicos e comerciais (ver abaixo).
5. **Clientes** ("Novo cliente" e "Nova piscina").

## Equipa

**Criar um colaborador:** "Novo colaborador", com o nome, o telemóvel, o perfil (técnico ou comercial) e as especialidades (pelo menos uma num técnico). O sistema cria o nome de utilizador (`primeiro.ultimo`) e uma **palavra-passe temporária, mostrada uma só vez**: comunicá-la ao colaborador pessoalmente. No primeiro acesso, a App Guimágua pede uma palavra-passe nova.

**Palavra-passe esquecida:** "Repor palavra-passe" envia o link para o email da conta; no acesso seguinte, a app pede uma palavra-passe nova.

**Saída de um colaborador:** "Desativar conta". A conta deixa de entrar e sai das escolhas da agenda; o histórico fica. "Reativar conta" desfaz.

## Clientes e piscinas

- **"Novo cliente":** nome, email, telefone (+351), morada, código postal, localidade, NIF. O número de cliente é atribuído automaticamente.
- **O email é importante:** se o cliente criar conta na App Cliente com o mesmo email, a conta fica ligada a esta ficha. A ficha mostra "Com conta na App Cliente" ou "Sem conta".
- **"Nova piscina":** tipo, tratamento (cloro ou sal), morada, dimensões, volume, equipamentos.
- **Fichas repetidas:** se um cliente criou conta na app com outro email, a App Cliente cria uma ficha nova. A ficha mostra "Possíveis fichas duplicadas" (mesmo telefone ou NIF), com a opção de passar a conta para a ficha certa.
- Um cliente que deixa de ser cliente: "Desativar". Nada se apaga.

## Agenda

- Vistas **dia**, **semana** e **mês**; carregar numa visita abre o detalhe ("Reagendar", "Cancelar agendamento").
- **"Novo agendamento de serviço":** cliente (pesquisa pelo nome ou email), piscina, serviço, dia e hora (08:00 a 19:00), colaborador. O sistema sugere quem tem a especialidade; "Mostrar todos os colaboradores" mostra os outros.
- Se o colaborador já tiver uma visita a essa hora, não grava ("Este colaborador já tem um serviço neste horário.").
- Se faltar stock para os produtos previstos, avisa; pode gravar-se com "Agendar com alerta de stock".
- "Imprimir escala" imprime o planeamento do dia.

## Pedidos & Orçamentos

1. Os pedidos chegam da App Cliente e da App Guimágua (anomalias), ou são criados no escritório. A fila mostra primeiro os que têm o prazo (SLA) mais curto: **crítico** quando faltam 6 horas ou menos.
2. Abrir o pedido, ver as fotos e o histórico da piscina, e passá-lo a "Em triagem".
3. **Responder:** escrever a resposta, contactar o cliente ("Abrir email", "Ligar ao cliente") e registar a resposta. O cliente vê-a na app.

**Avarias (orçamento técnico):**

| Passo | O que fazer no backoffice |
|---|---|
| Avaria por diagnosticar | "Marcar visita de diagnóstico" (abre a Agenda com o pedido) |
| O técnico confirma e faz o orçamento na app | — |
| "À espera de preços do fornecedor" | Pedir o preço ao fornecedor e preencher o preço com IVA de cada artigo e a previsão de entrega |
| "Orçamento pronto" | Imprimir o orçamento, enviá-lo ao cliente ("Abrir email do cliente") e "Registar envio ao cliente" |
| "Enviado ao cliente" | Quando o cliente responder: "Cliente aceitou" ou "Cliente recusou" |
| "Aceite" | Quando o pagamento antecipado chegar: "Registar pagamento" |
| "Pago" | "Marcar reparação": a Agenda abre com as peças do orçamento |

O cliente não aceita nem paga pela app: responde por telefone ou email.

## Inventário

- Três números por artigo: **stock físico** (no armazém), **comprometido** (reservado para visitas marcadas) e **projetado** (o que sobra depois dessas visitas).
- **"Ajustar stock":** entradas (ex.: "fatura do fornecedor n.º 123") e saídas (ex.: "material danificado"); o motivo é obrigatório e o stock não pode ficar negativo.
- O fecho de cada intervenção abate os produtos gastos.
- "Ver artigos inativos" mostra os artigos desativados.

## Relatórios & Histórico

- **Intervenções:** as visitas concluídas por período, tipo e técnico, com as leituras. "Ver detalhe" mostra a visita; "Imprimir / Guardar PDF" imprime o relatório.
- **Rotas da equipa:** as visitas de um colaborador num dia, com a hora do check-in e o atraso.
- **Movimentos de stock:** todas as entradas e saídas, com a origem e o motivo.
- Cada separador exporta para CSV (abre no Excel).

## Dashboard

- **KPIs** do dia; **Sensores em tempo real** (valores da água de cada piscina, a cada 5 minutos); **Alertas das leituras manuais**; **Possíveis avarias de sensores** (quando a leitura do técnico não bate com o sensor); **Escala Diária**; **Últimos Pedidos Recebidos**; **Alertas de Stock Crítico**.

## Boas práticas

- Não partilhar a conta de administrador nem a escrever em sítios visíveis.
- Comunicar as palavras-passe temporárias da equipa pessoalmente.
- Desativar em vez de apagar: o histórico mantém-se.
