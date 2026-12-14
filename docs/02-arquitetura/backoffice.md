# Arquitetura do Backoffice Web

Aplicação de página única (SPA) em React, servida pelo Firebase Hosting e usada só pela conta `admin`. As regras de engenharia completas estão no `AGENTS.md` do repositório; aqui descreve-se a estrutura e os padrões.

## Camadas

Fluxo obrigatório num só sentido:

```mermaid
flowchart LR
    C["Componentes e páginas (.jsx)<br/>src/features/modulo/components, pages"] --> H["Hooks (.js)<br/>src/features/modulo/hooks"]
    H --> S["Serviços (.js)<br/>src/services"]
    S --> F[(Firebase<br/>src/config/firebase.js)]
    C -.-> U["Domínio / utilitários (.js)<br/>src/features/modulo/utils"]
    H -.-> U
```

| Camada | Pode | Não pode |
|---|---|---|
| **Serviços** (`src/services/*.js`) | Importar `firebase/*` e `src/config/firebase.js`; devolver `{ id, ...data }` | Importar React |
| **Hooks** (`use<Modulo>.js`) | Guardar estado (`items`, `loading`, `error`), chamar serviços, gerir subscrições com limpeza; devolver `true`/`false` nas operações | Importar Firebase |
| **Utilitários** (`utils/*.js`) | Funções puras: validação, formulários (`toFormState`, `toPayload`), ordenação, rótulos | Firestore, estado React |
| **Componentes e páginas** | Mostrar dados e chamar callbacks; o estado vive na página | Importar Firebase ou serviços |

A regra "nenhum ficheiro fora de `src/services/` (e `src/config/`) importa `firebase/*`" é verificada antes de cada entrega.

## Estrutura de pastas

```
src/
  main.jsx             BrowserRouter + AuthProvider
  App.jsx              rotas
  config/firebase.js   app, auth, db e secondaryAuth (instância secundária, D-08)
  constants/           roles.js, modules.js (menu lateral)
  layout/              MainLayout, Sidebar, Header, Footer
  shared/components/   ConfirmDialog, ErrorAlert, FormField, LoadingSpinner, MessagePage, Modal,
                       ModulePlaceholder, Notice, StatusBadge, uiClasses
  styles/base.css      Tailwind 4 com os tokens @theme (primary, primary-dark, background)
  services/            um serviço por módulo + authService, userService, ticketPhotosService
  features/
    auth/              AuthProvider, RequireAuth, RequireRole, AuthPage
    dashboard/ tickets/ agenda/ reports/          Grupo A
    clients/ team/ services-catalog/ inventory/   Grupo B
```

**Relatórios em separadores (P-07, resolvida no BO #122):** a `ReportsPage.jsx` escolhe o separador por `?tab=` (`interventions`, `routes`, `stock`), sem rota nova. Intervenções é a lista do PR #59 (`useReports`) com o detalhe numa janela modal (`useInterventionDetail`, `InterventionDetail`); Rotas e Stock leem os técnicos e os serviços (`useReferenceData`) só quando se abrem. Todos os ficheiros de `features/reports/` são alcançados a partir de `src/main.jsx`.

**Verificação de ligações:** depois da P-07, convém confirmar antes de cada entrega que todos os ficheiros de `src/features/` são alcançados a partir de `src/main.jsx`. O build não falha com ficheiros soltos, porque não entram no pacote. A 14/12/2026 só `shared/components/ModulePlaceholder.jsx` está solto (já não é usado).

**Desvio conhecido das camadas:** `features/tickets/components/TicketPhoto.jsx` importa `getTicketPhotoUrl` diretamente de `services/ticketPhotosService.js`, quando um componente só devia receber dados de um hook. Não afeta o funcionamento; corrige-se passando a leitura do URL para um hook do módulo `tickets` (grupo A).

Tamanho a 14/12/2026 (ficheiros / linhas): agenda 46 / 4755, tickets 35 / 3312, clients 26 / 2727, reports 36 / 2318, dashboard 14 / 1974, services-catalog 16 / 1622, team 15 / 1410, inventory 13 / 1252, auth 8 / 305.

## Rotas e acesso

| Rota | Página | Proteção |
|---|---|---|
| `/auth` | Início de sessão e recuperação da palavra-passe | Pública |
| `/sem-acesso` | 403 | Sessão iniciada |
| `/` → `/dashboard` | Dashboard | `admin` |
| `/tickets` | Pedidos & Orçamentos | `admin` |
| `/agenda` | Agenda | `admin` |
| `/clients` | Clientes & Piscinas (`?client=<id>` abre a ficha) | `admin` |
| `/team` | Equipa & Técnicos | `admin` |
| `/services` | Serviços & Intervenções | `admin` |
| `/inventory` | Inventário & Stock | `admin` |
| `/reports` | Relatórios & Histórico | `admin` |
| `*` | 404 | Pública |

**Sessão:** o `AuthProvider` subscreve `onAuthStateChanged`; com sessão, lê `users/{uid}`. Uma conta com `is_active: false` é terminada logo; uma conta sem perfil fica com `role` nulo. `RequireAuth` manda para `/auth` quem não tem sessão; `RequireRole` manda para `/sem-acesso` quem não é `admin`.

## Firebase no backoffice

| Exportação | Uso |
|---|---|
| `auth` | Sessão do admin |
| `db` | Firestore (todos os serviços) |
| `secondaryAuth` | Instância secundária com persistência em memória: cria as contas da equipa sem terminar a sessão do admin (D-08, D-16) |
| `getStorage(db.app)` | Só nos serviços que leem fotografias (`reportsService.js`, `ticketPhotosService.js`) |

Variáveis de ambiente (`.env.local`, nunca no Git): as `VITE_FIREBASE_*` de `.env.example` e `VITE_STAFF_EMAIL_BASE` (base dos emails da equipa, D-16). Sem uma `VITE_FIREBASE_*`, a aplicação falha no arranque com a lista das que faltam.

## Padrões usados

| Padrão | Onde | Porquê |
|---|---|---|
| Hooks com `let ignore = false` e `key` para recarregar | Todos os módulos | Evita atualizar estado de um pedido antigo; sem `useEffect` a copiar props |
| `onSnapshot` com limpeza no `return` | Agenda do dia, telemetria do dashboard | Tempo real sem subscrições perdidas |
| Paginação por cursor (`startAfter` com o último documento) | Clientes, pedidos, inventário, consumíveis, relatórios | RNF-WEB02 |
| `getCountFromServer` | Contadores das listas | Uma leitura por cada 1000 documentos |
| Leituras por id em blocos de 30 | Nomes de clientes, piscinas, serviços | Limite do operador `in` |
| `runTransaction` | Agenda (marcar, cancelar), pedidos (cada transição), inventário (criar com SKU, ajustar), clientes (criar com número) | Confirma o estado antes de escrever; contadores sem repetidos |
| `writeBatch` | Passar a conta da App para outra ficha (D-25) | Duas fichas mudam juntas |
| Impressão numa janela própria (`window.print`) | Orçamento técnico, agenda do dia, relatório da intervenção (detalhe dos Relatórios) | PDF sem servidor (D-24) |
| Formulários controlados com `noValidate`, validação em JS, `disabled={saving}` e dados mantidos em caso de erro | Todos os formulários | RNF-GLB03 |
| Rótulos PT-PT num mapa por módulo (`utils/labels.js`) | Todos os enums | D-07 |
| Datas com `Intl.DateTimeFormat('pt-PT', { timeZone: 'Europe/Lisbon' })` | Todos os módulos | Hora de Lisboa, mesmo num browser noutro fuso |

## Build e publicação

`npm run build` (Vite) gera `dist/`, servido pelo Firebase Hosting com reescrita de todas as rotas para `index.html` (`firebase.json`). O build avisa que o pacote principal passa os 500 kB (aviso conhecido, sem efeito no funcionamento). Publicação: [`08-operacao/`](../README.md) (fase 5).
