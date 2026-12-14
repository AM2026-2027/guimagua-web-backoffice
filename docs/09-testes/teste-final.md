# Guião do teste final

Um percurso completo pelos quatro componentes, pela ordem em que o trabalho acontece na empresa. Cada passo diz o que fazer e o que deve acontecer; marcar **OK** ou anotar o problema. No fim, os problemas viram PR ou entradas em [`../decisoes.md`](../decisoes.md).

Duração prevista: 2 a 3 horas. Convém fazer o teste num só dia, porque o check-in só é possível no dia da visita.

## 0. Preparação

| # | Verificar | OK |
|---|---|---|
| 0.1 | Regras do Firestore (a versão com a P-01 e a P-05) e do Storage publicadas a partir de [`../03-dados/regras/`](../03-dados/regras/) ([`../08-operacao/`](../08-operacao/README.md)) | |
| 0.2 | Os 16 índices compostos de [`../03-dados/indices.md`](../03-dados/indices.md) existem e estão "Ativados" (o 16, `stock_movements`, criado a 14/12/2026) | |
| 0.3 | O backoffice publicado é o da `main` atual (https://guimagua-app.web.app) | |
| 0.4 | O simulador está a correr no miniPC (`docker compose logs -f simulador` mostra "Envio concluído" a cada 5 minutos) | |
| 0.5 | APK da App Guimágua e da App Cliente instalados a partir da `main` atual, em dois telemóveis ou emuladores com câmara | |
| 0.6 | Um email de teste com caixa de correio acessível para o cliente, que **não** seja o do product owner (por exemplo, um alias `empresa+cliente1@gmail.com`) | |
| 0.5a | App Check (P-02): o token de depuração de cada telemóvel com a App Guimágua está registado na consola ([`../08-operacao/`](../08-operacao/README.md#app-check-p-02)); a obrigatoriedade no AI Logic pode ficar desligada até ao passo 7.5 | |
| 0.7 | Uma folha para anotar: número do cliente, nomes de utilizador e palavras-passe temporárias da equipa (apagar no fim) | |

## 1. Backoffice: configuração

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 1.1 | Entrar com a conta `admin` | Abre o Dashboard; o menu tem os 8 módulos | |
| 1.2 | Dashboard › "Configurar limiares": pH mínimo 7,6 e máximo 7,2 | Recusa: o mínimo tem de ser menor que o máximo | |
| 1.3 | Repor os valores (pH 7,2–7,6, cloro 1,0–2,0, temperatura 22–30) e gravar | Grava; os alertas usam os valores novos | |
| 1.4 | Inventário › "Novo artigo": um químico (ex.: "Cloro granulado", kg, stock 20, mínimo 5) e uma peça (ex.: "Rolamento de bomba", un, stock 2) | SKU gerado com o prefixo da categoria (QUI, PEC); aparecem na lista com o estado do stock | |
| 1.5 | "Ajustar stock" do cloro: -1, sem motivo | Recusa: o motivo é obrigatório | |
| 1.6 | Ajustar -1 com o motivo "material danificado" | Stock 19; Relatórios › Movimentos de stock mostra a saída com a origem "Ajuste no backoffice" | |
| 1.7 | Serviços › "Novo serviço": manutenção (60 min, checklist com 3 passos, cloro como produto previsto), reparação e vistoria comercial | Aparecem na lista com o tipo certo; a checklist fica pela ordem | |
| 1.8 | Equipa › "Novo colaborador": um técnico com especialidade e um comercial | Mostra o nome de utilizador e a palavra-passe temporária **uma vez**; anotar | |
| 1.9 | Tentar criar outro colaborador com o mesmo nome de utilizador | Recusa | |
| 1.10 | Clientes › "Novo cliente" com o email de teste, telefone +351, NIF válido; "Nova piscina" com tratamento a sal | Número de cliente atribuído; a piscina aparece na ficha | |
| 1.11 | Novo cliente com NIF inválido ou telefone sem 9 dígitos | Recusa, sem apagar o que foi escrito | |

## 2. App Cliente: conta e piscina

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 2.1 | "Criar conta" com o email de teste e uma palavra-passe só com letras | Recusa: precisa de letra e número, mínimo 8 | |
| 2.2 | Criar a conta com uma palavra-passe válida | Ecrã "Confirme o seu email" | |
| 2.3 | Carregar no link do email e em "Já confirmei" | Entra **sem** pedir os dados: ficou ligada à ficha criada em 1.10 | |
| 2.4 | Backoffice › ficha do cliente | Indica "Com conta na App Cliente" | |
| 2.5 | App › Início | "Olá, <nome>"; Estado da água com pH, cloro, temperatura e **salinidade** (piscina de sal) e "Sensor · há N min" | |
| 2.6 | Perfil › "Editar": mudar a localidade e gravar | "Dados atualizados."; o backoffice mostra a localidade nova | |

## 3. Agenda

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 3.1 | Agenda › "Novo agendamento de serviço": manutenção para **hoje**, piscina do cliente, técnico de 1.8 | Grava; aparece no dia e na semana | |
| 3.2 | Outro agendamento para o mesmo técnico, a uma hora que se sobrepõe | "Este colaborador já tem um serviço neste horário."; não grava | |
| 3.3 | Vistoria comercial para hoje, para o comercial de 1.8 | Só aparecem comerciais como responsáveis | |
| 3.4 | Inventário | O cloro mostra stock comprometido; o projetado baixa | |
| 3.5 | App Cliente › Início | "Próxima visita" com a data, a hora e o técnico | |

## 4. App Guimágua: técnico

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 4.1 | Entrar com o nome de utilizador e a palavra-passe temporária do técnico | Pede "Nova palavra-passe" | |
| 4.2 | Escolher a nova palavra-passe; sair e voltar a entrar com ela | Entra direto em "Serviços do dia", sem voltar a pedir | |
| 4.3 | Serviços do dia | A visita de 3.1 no roteiro, com "Abrir no Waze / Maps" e "Telefonar" | |
| 4.4 | Antes do check-in: forçar no simulador uma avaria `offset` de cloro para a piscina (`scenarios/forced.json`, [`../07-simulador/`](../07-simulador/README.md)) | O registo do simulador diz "Cenário … aplicado" | |
| 4.5 | Abrir a visita e "Fazer check-in" | Passa a "Em curso" com a hora; App Cliente não muda | |
| 4.6 | Marcar 2 dos 3 passos da checklist | Progresso 67 %; a checklist não impede o fecho | |
| 4.7 | Leituras: pH 9,5 | Erro: fora do intervalo válido | |
| 4.8 | Leituras válidas (pH 7,4, cloro 1,5, temperatura 26, salinidade 4) | O cloro mostra "Diferente do sensor"; os outros não | |
| 4.9 | "Registar produtos": 2 kg de cloro (atalho "Adicionar rápido") | Lista com o total; "O stock só é abatido ao concluir" | |
| 4.10 | "Concluir intervenção" sem fotografias | Mostra o que falta: foto "Antes", foto "Depois", assinatura | |
| 4.11 | Fotos "Antes", "Depois" e uma extra | "Enviada" em cada uma | |
| 4.12 | "Reportar anomalia": equipamento "Bomba", descrição com 10+ caracteres, urgência Alta, uma foto | "Anomalia enviada ao backoffice" | |
| 4.13 | Cliente assina; "Confirmar assinatura" | "Assinatura do cliente guardada" | |
| 4.14 | "Concluir intervenção" › "Concluir" | "Intervenção concluída."; a visita sai das pendentes | |
| 4.15 | Backoffice › Inventário | Cloro: físico 17, comprometido sem esta visita | |
| 4.16 | Backoffice › Relatórios › Movimentos de stock | Saída de 2 kg com a origem "Intervenção" | |
| 4.17 | Dashboard › "Possíveis avarias de sensores" | A piscina aparece com o cloro | |

## 5. Backoffice: relatórios

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 5.1 | Relatórios › Intervenções, período de hoje | A visita de 4 com as leituras; os valores fora destacados; as estatísticas só com "Intervenções concluídas" e "Leituras físico-químicas" e sem "Sem PDF registado" na lista (P-03) | |
| 5.2 | "Ver detalhe" | Leituras, consumíveis, checklist, notas, check-in com atraso, aviso de anomalia, número de fotografias | |
| 5.3 | Em "Notas do técnico", confirmar se aparecem as notas que o técnico escreveu | Aparecem as notas do técnico; as do agendamento aparecem à parte, em "Notas do agendamento" (P-08) | |
| 5.3a | Na lista, uma intervenção sem leituras | A coluna "Parâmetros registados" diz "Sem leituras registadas", sem notas | |
| 5.4 | "Imprimir / Guardar PDF" | Abre a impressão do browser com o relatório | |
| 5.5 | Rotas da equipa: técnico de 1.8, hoje | A visita com a hora prevista, o check-in e o atraso | |
| 5.6 | Movimentos de stock: "Só saídas" | Lista sem erro (precisa do índice 16) | |
| 5.7 | "Exportar … (CSV)" em cada separador | Ficheiro abre no Excel com acentos corretos | |

## 6. Avaria com orçamento (D-20)

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 6.1 | App Cliente › Serviços › "Novo pedido": Avaria, descrição curta (5 caracteres) | Recusa: mínimo 10 | |
| 6.2 | Avaria com descrição válida e 1 foto | "Pedido enviado."; junta-se ao pedido da anomalia de 4.12 (o mesmo pedido de avaria da piscina) | |
| 6.3 | Backoffice › Pedidos | O pedido em "Pendente de triagem", com as duas avarias e as fotos | |
| 6.4 | "Marcar visita de diagnóstico" → Agenda, hoje, técnico de 1.8 | O pedido passa a "Em triagem" e mostra a visita marcada | |
| 6.5 | App Guimágua: check-in na visita de diagnóstico | Aparece "Diagnóstico da avaria" | |
| 6.6 | "Sim, confirma-se"; diagnóstico; orçamento com a peça do inventário, mão de obra 80 € e um "Artigo sem preço" | Grava; o orçamento fica "À espera de preços do fornecedor" | |
| 6.7 | Concluir a visita sem o diagnóstico registado (repetir noutra visita, se possível) | Bloqueia: "Falta registar o diagnóstico da avaria" | |
| 6.8 | Backoffice › pedido: preencher o preço do artigo e a previsão de entrega | Passa a "Orçamento pronto" com os totais com IVA | |
| 6.9 | Imprimir o orçamento; "Registar envio ao cliente" | "Enviado ao cliente" | |
| 6.10 | App Cliente › Serviços | O pedido mostra o estado; **não** mostra as linhas do orçamento | |
| 6.11 | "Cliente aceitou" → "Registar pagamento" → "Marcar reparação" | A Agenda abre com as peças do orçamento; ao gravar, o pedido fica "Reparação marcada" e respondido | |
| 6.12 | App Guimágua: fazer a reparação e concluir | Concluída; stock da peça abatido | |
| 6.13 | App Cliente › Piscinas › relatório da reparação | "Produtos, serviços e valores" com os valores do orçamento aceite e o total com IVA | |

## 7. Vistoria comercial

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 7.1 | App Guimágua com o comercial (primeiro acesso como em 4.1) | Abre "Vistorias" com a vistoria de 3.3 | |
| 7.2 | "Iniciar vistoria"; "Concluir vistoria" logo a seguir | Bloqueia: tipo de projeto e foto do local | |
| 7.3 | Tipo "Remodelação"; foto do local; medidas 60 × 4 | Erro: entre 1 e 50 m | |
| 7.4 | Medidas 8 × 4, forma "Com escada romana", o que o cliente pretende | Aceita | |
| 7.5 | "Gerar simulação" (com rede) | Em até um minuto, imagem "Antes / Simulação"; "Guardar esta simulação" | |
| 7.6 | "Concluir vistoria" | "Vistoria concluída." | |
| 7.7 | Backoffice › Relatórios › Ver detalhe da vistoria | Tipo, forma, medidas, desejos, foto do local e simulação | |
| 7.5a | Consola › App Check › Firebase AI Logic | Os pedidos da simulação aparecem como verificados. Se a obrigatoriedade estiver ativa, repetir 7.5 num telemóvel sem token registado: a simulação falha | |
| 7.8 | Firebase › Faturação | O custo das simulações aparece e está dentro do orçamento (D-21) | |

## 8. App Cliente: relatórios e pedidos

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 8.1 | Piscinas › histórico | As visitas concluídas, sem a vistoria | |
| 8.2 | "Ver relatório" da manutenção | Leituras, checklist (feita / não feita), produtos com preços, notas do técnico, fotografias e assinatura | |
| 8.3 | "Guardar PDF" e "Partilhar" | O PDF abre noutra app com o mesmo conteúdo | |
| 8.4 | Pedido de "Orçamento de remodelação"; no backoffice, responder com uma mensagem | Na app, "Resposta da Guimágua" com o texto | |
| 8.5 | Início, com o cliente a ver a água: forçar no simulador um episódio de pH alto | Cartão "pH está alto (…). O ideal é entre 7,2 e 7,6…" | |

## 9. Dashboard

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 9.1 | KPIs | Contagens coerentes com o que foi feito hoje | |
| 9.2 | "Sensores em tempo real" | A piscina do teste com "Sensor (simulado)" e os valores a mudar a cada 5 min | |
| 9.3 | Escala Diária, Últimos Pedidos Recebidos | As visitas e os pedidos do teste | |
| 9.4 | Ajustar o stock da peça para 0 | Aparece em "Alertas de Stock Crítico" | |

## 10. Sem rede (RNF-TEC01)

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 10.1 | Nova manutenção para hoje. Na App Guimágua, abrir a visita e pôr o telemóvel em modo de avião | "Sem ligação: a mostrar os dados guardados" | |
| 10.2 | Check-in, checklist, leituras, produtos, notas | Tudo aceite sem rede | |
| 10.3 | Fotografia sem rede | Fica "Tentar de novo" (o envio de fotografias precisa de rede) | |
| 10.4 | Voltar a ligar a rede; enviar as fotos; assinar; concluir | Sincroniza; o backoffice mostra a visita concluída | |

## 11. Segurança e casos-limite

| # | Ação | Resultado esperado | OK |
|---|---|---|---|
| 11.1 | Entrar no backoffice com o email da conta do técnico | Página "sem acesso" (`/sem-acesso`, 403): o backoffice é só do `admin` | |
| 11.2 | Entrar na App Guimágua com a conta do cliente | Recusado | |
| 11.3 | Backoffice › Equipa › desativar o comercial; tentar entrar na App Guimágua | Recusado | |
| 11.4 | "Repor palavra-passe" do técnico | Envia o link para o email da conta; no próximo acesso pede palavra-passe nova | |
| 11.5 | Desativar o cliente no backoffice; abrir a App Cliente | Não entra | |
| 11.6 | Criar outra conta na App Cliente com um email que tem ficha mas já está ligada a outra conta | Recusa a ligação | |
| 11.7 | Agenda: cancelar uma visita agendada; na App Guimágua, tentar o check-in | "Esta visita foi cancelada no backoffice." | |
| 11.7a | Nova visita para hoje. Na App Guimágua, abrir a visita e pôr o telemóvel em modo de avião; no backoffice, cancelá-la; no telemóvel, fazer o check-in e voltar a ligar a rede | A escrita é recusada ao sincronizar (P-01) e a visita passa a aparecer como cancelada | |
| 11.7b | Com o comercial, abrir a App Guimágua e confirmar que não há nada de pedidos | As regras já não deixam o comercial ler pedidos (P-05); a app não tem esse ecrã | |
| 11.8 | Agendar uma manutenção cujo produto previsto não tem stock | Aviso de stock; só grava com "Agendar com alerta de stock" | |

## 12. Fecho do teste

| # | Ação | OK |
|---|---|---|
| 12.1 | Apagar no simulador os cenários forçados usados | |
| 12.2 | Desativar (não apagar) as contas e fichas de teste, ou manter as que servem de demonstração | |
| 12.3 | Destruir a folha com as palavras-passe temporárias | |
| 12.4 | Registar os problemas encontrados em [`../decisoes.md`](../decisoes.md) (pendentes) ou em PR | |
