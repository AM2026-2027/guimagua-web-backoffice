# Regras de segurança do Firebase Storage

Fotografias e assinaturas ficam no Firebase Storage (D-09); o Firestore guarda só os caminhos. As regras do Storage podem consultar o Firestore (`firestore.get`), e é assim que sabem a que cliente ou colaborador pertence cada ficheiro.

- **Quem publica:** só o product owner, na consola (D-13).
- **Texto de referência:** [`regras/storage.rules.txt`](regras/storage.rules.txt). **Atenção:** ao contrário das regras do Firestore, este texto foi **montado** a 14/12/2026 a partir das decisões, dos blocos pedidos nos PR e do que o código faz, porque a versão publicada não estava registada. Antes de o usar, comparar com a consola; depois, guardar aqui a versão publicada.
- Cada `firestore.get` nas regras do Storage conta como uma leitura no Firestore.

## Matriz de acessos

| Caminho | Admin (backoffice) | Técnico | Comercial | Cliente |
|---|---|---|---|---|
| `appointments/{id}/photos/*` (fotografias e assinatura) | Ler | Ler, escrever e apagar, nas visitas atribuídas | — | Ler, nas visitas da própria ficha |
| `appointments/{id}/survey/site.jpg`, `simulation.jpg` | Ler | — | Ler e escrever, nas vistorias atribuídas | — |
| `tickets/{id}/*` | Ler | Ler; escrever nos pedidos de avaria | — | Ler e escrever, nos pedidos da própria ficha |
| Qualquer outro caminho | — | — | — | — |

## Limites dos ficheiros

| Tipo | Formato | Tamanho na regra | Comprimido no dispositivo até |
|---|---|---|---|
| Fotografia | `image/jpeg` | < 1 600 000 bytes | 1 500 000 bytes (RNF-COM01) |
| Assinatura | `image/png` | < 1 600 000 bytes | Um traço desenhado, muito abaixo do limite |

A margem de 100 KB entre a compressão e a regra evita recusas por causa dos metadados.

## Porque é que cada regra é assim

- **O pedido é gravado antes das fotografias.** A App Cliente e a App Guimágua criam o ticket no Firestore e só depois enviam as fotografias; assim a regra já consegue ler o `client_id` do ticket. Se o envio falhar, a app oferece "Tentar de novo" (ou "Enviar sem elas", na App Cliente) e reutiliza o mesmo ticket.
- **O técnico apaga fotografias** quando substitui a "Antes" ou a "Depois", ou retira uma extra, antes do fecho.
- **O cliente lê as fotografias e a assinatura** da intervenção para o relatório e o PDF (RF-CLI03); não lê as fotografias da vistoria comercial, que não aparecem no histórico dele.
- **O comercial lê a foto do local** para gerar a simulação por IA (D-21).
- **O backoffice só lê**, com `getDownloadURL` (miniaturas e "abrir em separador novo"); nunca escreve. O relatório PDF não vai para o Storage (D-24).

Caminhos, nomes de ficheiro e quem os grava: [`storage.md`](storage.md).
