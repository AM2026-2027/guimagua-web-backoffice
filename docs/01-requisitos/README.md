# Requisitos

Os requisitos são os da **1.ª entrega** (relatório `PWADM_2026AM_Grupo01_entrega1.pdf`, na raiz da pasta do projeto): 29 requisitos, divididos por componente. Desde então, as decisões em [`../decisoes.md`](../decisoes.md) alteraram alguns, e o código implementou-os. Esta pasta diz, para cada um, **o que existe hoje e porquê**.

| Documento | Conteúdo |
|---|---|
| [`requisitos.md`](requisitos.md) | Cada requisito: texto original, estado, o que foi implementado, alterações por decisão, evidência (código e PR), limitações |
| [`rastreabilidade.md`](rastreabilidade.md) | Matrizes requisito → decisão → código → PR → testes; user stories → critérios de aceitação; decisão → requisitos afetados |

## Estado a 14/12/2026

| Estado | N.º | Requisitos |
|---|---|---|
| ✅ Implementado | 14 | RF-WEB01, RF-WEB03, RF-WEB04, RNF-WEB01, RNF-WEB02, RF-CLI02, RF-TEC02, RF-TEC03, RNF-TEC01, RNF-TEC02, RF-COM01, RF-COM02, RNF-COM01, RNF-GLB03 |
| 🔄 Com alterações por decisão | 9 | RF-WEB02, RF-WEB05, RF-WEB06, RF-CLI01, RF-CLI03, RF-TEC04, RF-COM03, RNF-GLB01, RNF-GLB02 |
| ◐ Parcial | 3 | RF-WEB07 (sem histórico dos equipamentos; detalhe, rotas e stock dos relatórios sem ligação, P-07), RNF-CLI01 (sem funcionalidades RGPD na App), RF-TEC01 (check-in sem validar a localização) |
| ⛔ Substituído | 2 | RF-WEB08 (PDF no dispositivo, D-24), RNF-GLB04 (Storage, D-09) |
| ❌ Não implementado | 1 | RF-GLB01 (notificações; a D-17 passou-as a locais, mas nenhuma app as tem) |

## Por componente

| Componente | RF | RNF | Notas |
|---|---|---|---|
| Backoffice Web | RF-WEB01 a RF-WEB08 | RNF-WEB01, RNF-WEB02 | Oito módulos; nos Relatórios só a lista está ligada (P-07); o RF-WEB08 passou ao PDF da App Cliente |
| App Cliente | RF-CLI01 a RF-CLI03 | RNF-CLI01 | Os três RF implementados; a privacidade depende da plataforma |
| App Guimágua (técnico) | RF-TEC01 a RF-TEC04 | RNF-TEC01, RNF-TEC02 | Fecho atómico e offline; check-in sem localização |
| App Guimágua (comercial) | RF-COM01 a RF-COM03 | RNF-COM01 | Vistoria com simulação por IA (D-21) |
| Transversais | RF-GLB01 | RNF-GLB01 a RNF-GLB04 | Notificações por fazer |

## Requisitos fora de âmbito

Ficaram fora por decisão, e não contam como requisitos por cumprir:
- portal web do cliente, landing page e catálogo público (D-01);
- compras, checkout e pagamentos nas apps (D-19);
- marcação de visitas pelo cliente ou por algoritmo (US06): o cliente faz um pedido na App e o backoffice marca.

## Material da 1.ª fase

A lista original, a especificação formal, as user stories do MVP e a matriz da 1.ª fase estão em [`../_arquivo/trello/01-requisitos/`](../_arquivo/trello/01-requisitos/README.md).
