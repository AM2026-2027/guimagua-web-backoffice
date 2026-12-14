# Guimágua Smart Pool — Backoffice Web

Backoffice de gestão interna da Guimágua: dashboard com alertas e telemetria, pedidos e orçamentos, agenda, clientes e piscinas, equipa, serviços, inventário e relatórios. Só para a conta de administrador. Partilha o projeto Firebase (Auth, Cloud Firestore, Storage) com as apps Android (App Cliente e App Guimágua) e com o simulador de telemetria.

**Publicado em:** https://guimagua-app.web.app

**Stack:** React 19 · Vite 8 · Tailwind CSS v4 · Firebase JS SDK v13 · React Router v8 · Node 22

## Arranque

```bash
npm ci
cp .env.example .env.local   # preencher as chaves VITE_FIREBASE_* e VITE_STAFF_EMAIL_BASE (pedir ao responsável do projeto)
npm run dev
```

Outros comandos: `npm run lint`, `npm run build`, `npm run preview`. No Windows, se o PowerShell bloquear scripts, usa `npm.cmd run …`.

## Estrutura

```
src/
  config/      ligação ao Firebase
  constants/   roles e módulos (menu)
  services/    única camada que fala com o Firebase
  features/    um módulo por pasta (pages/, components/, hooks/, utils/)
  layout/      sidebar, header, footer
  shared/      componentes reutilizáveis
docs/          documentação dos quatro repositórios (ver docs/README.md)
```

## Como trabalhamos

- Regras de engenharia e fronteiras entre grupos: [`AGENTS.md`](AGENTS.md). Valem para pessoas e para os agentes de IA.
- Fluxo Git: `feat/<a|b>-<modulo>` → PR para `grupo-<a|b>` → PR para `main`. Alterações partilhadas entram via `chore/*` direto para a `main`. Cada PR corre lint e build na CI.
- Documentação por módulo: [`docs/modulos.md`](docs/modulos.md) e [`docs/04-backoffice/`](docs/04-backoffice/README.md) · modelo de dados: [`docs/modelo-dados.md`](docs/modelo-dados.md) · decisões: [`docs/decisoes.md`](docs/decisoes.md).

### Com o Claude Code

Pré-requisitos (uma vez por máquina): Claude Code, GitHub CLI (`winget install GitHub.cli` e depois `gh auth login`) e um `.env.local` preenchido.

Na raiz do repositório, num branch `feat/<a|b>-<modulo>`:
1. `claude`
2. `/novo-modulo <modulo>`: lê a documentação e o código, propõe o plano e espera aprovação.
3. Implementar.
4. `/fechar-modulo`: prova (lint, build, fronteiras), commit, push e PR para o grupo. Depois de um colega aprovar, corre-se de novo para fazer o merge.
5. `/publicar grupo-a|grupo-b` (responsável do grupo): PR do grupo para a `main`, sincronização dos grupos e deploy de produção.

Com outros agentes: [`docs/prompts/arranque-modulo.md`](docs/prompts/arranque-modulo.md).

## Deploy

Produção no **Firebase Hosting**, só a partir da `main` (`/publicar`, ou à mão: `npm run build` e depois `npx firebase-tools deploy --only hosting`).
Configuração uma vez por quem publica: `npx firebase-tools login` e `npx firebase-tools use --add`. Este último substitui o marcador em `.firebaserc` pelo ID do projeto; faz commit desse ficheiro.
As regras do Firestore e do Storage não se publicam a partir daqui (D-13).

## Documentação

Toda a documentação do projeto (backoffice, apps e simulador) está em [`docs/`](docs/README.md):

| Para… | Ler |
|---|---|
| Visão geral, perfis e glossário | [`docs/00-visao-geral/`](docs/00-visao-geral/README.md) |
| Requisitos e o que foi feito | [`docs/01-requisitos/`](docs/01-requisitos/README.md) |
| Arquitetura e diagramas | [`docs/02-arquitetura/`](docs/02-arquitetura/README.md) |
| Dados, regras, índices, custos | [`docs/modelo-dados.md`](docs/modelo-dados.md), [`docs/03-dados/`](docs/03-dados/README.md) |
| Módulos do backoffice | [`docs/04-backoffice/`](docs/04-backoffice/README.md) |
| Ambiente, segredos e publicação | [`docs/08-operacao/`](docs/08-operacao/README.md) |
| Teste final | [`docs/09-testes/teste-final.md`](docs/09-testes/teste-final.md) |
| Manual do administrador | [`docs/10-manuais/admin.md`](docs/10-manuais/admin.md) |
