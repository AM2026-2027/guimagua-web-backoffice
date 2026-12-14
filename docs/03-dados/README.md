# Dados

Tudo o que diz respeito aos dados partilhados pelas quatro componentes (Backoffice, App Guimágua, App Cliente e simulador), que usam o **mesmo projeto Firebase** (`guimagua-app`).

| Documento | Conteúdo |
|---|---|
| [`../modelo-dados.md`](../modelo-dados.md) | **Modelo de dados oficial**: coleções, campos, quem escreve cada um, enums, ciclos de vida e histórico de alterações. Fica na raiz de `docs/` porque os `AGENTS.md` e as skills dos quatro repositórios apontam para lá |
| [`validacoes.md`](validacoes.md) | Regras de validação de cada campo, nas três aplicações |
| [`regras-firestore.md`](regras-firestore.md) | Regras de segurança do Firestore explicadas: perfis, matriz de acessos, bloco a bloco, como testar |
| [`regras-storage.md`](regras-storage.md) | Regras de segurança do Storage explicadas |
| [`regras/`](regras/) | Texto das regras (`.txt`, para não serem publicadas por engano, D-13) |
| [`indices.md`](indices.md) | Índices compostos necessários e consultas que os usam |
| [`storage.md`](storage.md) | Caminhos dos ficheiros, compressão e leitura |
| [`quotas-custos.md`](quotas-custos.md) | Utilização gratuita, escritas, leituras, estimativas e como acompanhar |

## Princípios

1. **Um só projeto Firebase** (Auth, Firestore, Storage, AI Logic, Hosting) para todas as componentes; não há servidor próprio nem Cloud Functions (D-14).
2. **Modelo único** em inglês `snake_case`, com enums em minúsculas (D-02, D-07).
3. **As regras de segurança são a fronteira**: cada aplicação só consegue o que as regras deixam; o perfil vem de `users/{uid}.role` (D-18).
4. **Nada se apaga** a partir das aplicações: desativa-se (`is_active: false`).
5. **Escritas que mexem em vários documentos são atómicas** (transação ou batch): fecho da intervenção, marcação e cancelamento de visitas, criação de fichas e artigos com contador, ajustes de stock, passos do orçamento técnico, passagem da conta da App para outra ficha.
6. **Dentro da utilização gratuita**, com paginação, contagens no servidor, dados copiados e cache offline.
