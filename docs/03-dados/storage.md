# Ficheiros no Firebase Storage

Todos os ficheiros (fotografias e assinaturas) ficam no bucket por omissão do projeto Firebase (D-09). O Storage exige o plano Blaze (D-14). O Firestore guarda o **caminho** de cada ficheiro, nunca o URL; quem precisa de mostrar o ficheiro pede-o com o SDK (`getDownloadURL` no backoffice, `getBytes`/`getFile` nas apps), o que passa sempre pelas regras.

## Caminhos

| Caminho | Conteúdo | Gravado por | Campo no Firestore |
|---|---|---|---|
| `appointments/{id}/photos/before.jpg` | Fotografia "Antes" da intervenção (substituível) | App Guimágua, técnico | `appointments.photo_paths` |
| `appointments/{id}/photos/after.jpg` | Fotografia "Depois" (substituível) | App Guimágua, técnico | `appointments.photo_paths` |
| `appointments/{id}/photos/extra_<epoch>.jpg` | Fotografias extra, até 4 | App Guimágua, técnico | `appointments.photo_paths` |
| `appointments/{id}/photos/signature.png` | Assinatura do cliente, se estava presente | App Guimágua, técnico | `appointments.signature_path` |
| `appointments/{id}/survey/site.jpg` | Foto do local da vistoria (substituível) | App Guimágua, comercial | `appointments.photo_paths` |
| `appointments/{id}/survey/simulation.jpg` | Simulação por IA escolhida (substituível) | App Guimágua, comercial | `appointments.photo_paths` |
| `tickets/{id}/anomaly_<epoch>.jpg` | Fotografias das avarias, até 3 por avaria | App Guimágua (técnico) e App Cliente | `tickets.photo_paths` e `tickets.anomalies[].photo_paths` |
| `tickets/{id}/photo_<epoch>.jpg` | Fotografias de outros pedidos da App Cliente | App Cliente | `tickets.photo_paths` |
| ~~`appointments/{id}/report.pdf`~~ | Previsto para o relatório PDF; **abandonado** (D-24) | — | `appointments.report_pdf_path` (sempre `null`) |

`<epoch>` é o instante da captura em milissegundos, o que torna cada nome único sem consultas.

## Tratamento no dispositivo

| Passo | App Guimágua | App Cliente |
|---|---|---|
| Captura | App de câmara do sistema (sem permissão `CAMERA` própria), através de um `FileProvider` | Câmara do sistema ou seletor de fotografias, através de um `FileProvider` |
| Compressão | JPEG; o maior lado até 1920 px; qualidade de 85 a 45 (passos de 10) até caber em 1,5 MB | JPEG até 1,5 MB, com o mesmo método |
| Localização | A App Guimágua grava as coordenadas GPS nos metadados (EXIF) das fotografias da intervenção, quando a localização está disponível | — |
| Envio | Num âmbito da aplicação: continua se o técnico mudar de ecrã. Sem rede, falha e fica "Tentar de novo" (o Storage não tem fila offline como o Firestore) | Depois de o ticket estar gravado; as que falham ficam com "Tentar de novo" ou "Enviar sem elas" |
| Pré-visualização | Cópia local comprimida, até o envio terminar | Cópia local na cache (`request_photos/`) |

## Leitura

| Quem | Como | Limite |
|---|---|---|
| Backoffice | `getDownloadURL` (`reportsService.js`, `ticketPhotosService.js`): miniaturas e "abrir num separador novo", onde também se pode descarregar | — |
| App Cliente | `getBytes` das fotografias e da assinatura da visita, para o relatório e o PDF | 2 MB por ficheiro |
| App Guimágua | `getFile` das fotografias de uma avaria já enviada (pré-visualização) e `getBytes` da foto do local para a simulação | 1,5 MB |

## Custos

O Storage tem uma utilização gratuita no plano Blaze; os valores e a estimativa para este projeto estão em [`quotas-custos.md`](quotas-custos.md). Não há limpeza automática: as fotografias ficam enquanto existir a visita ou o pedido, porque nada é apagado.
