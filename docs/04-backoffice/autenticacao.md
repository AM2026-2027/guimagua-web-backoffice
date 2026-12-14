# Autenticação e acesso

**Rotas:** `/auth`, `/sem-acesso` · **Pasta:** `src/features/auth/` · **Serviços:** `authService.js`, `userService.js` · **Requisitos:** RNF-GLB01 · **Decisões:** D-08, D-16, D-18 · **PR:** #1, #3 · **Protótipos:** [`prototipos/auth/`](prototipos/auth/)

Ficheiros partilhados: só mudam por um PR `chore/*` (ver `AGENTS.md`).

## Ecrã de entrada (`/auth`)

| Elemento | Comportamento |
|---|---|
| Endereço de e-mail e palavra-passe | Início de sessão com o Firebase Auth (`signInWithEmailAndPassword`) |
| "Lembrar sessão neste posto" | Ligado por omissão: a sessão fica guardada no browser (`browserLocalPersistence`). Desligado: acaba quando se fecha o separador (`browserSessionPersistence`) |
| "Esqueceu-se da palavra-passe?" | Mostra o formulário de recuperação: envia o email de reposição do Firebase (`sendPasswordResetEmail`) |
| "Voltar ao início de sessão" | Volta ao formulário de entrada |

Mensagens de erro (`utils/authErrors.js`): credenciais incorretas, email inválido, conta inexistente, conta desativada, demasiadas tentativas, sem rede, erro inesperado.

## Quem entra

```mermaid
flowchart TD
    A[Sessão do Firebase Auth] -->|não| L[/auth/]
    A -->|sim| P{users/uid existe?}
    P -->|não| F[/sem-acesso: role nulo/]
    P -->|sim| I{is_active == false?}
    I -->|sim| O[Termina a sessão]
    I -->|não| R{role == admin?}
    R -->|não| F
    R -->|sim| M[Módulos]
```

- **Só a conta `admin`** entra nos módulos (`RequireRole allowedRoles={[ROLES.ADMIN]}`). Há uma única conta `admin`, criada uma vez na consola do Firebase, que o módulo Equipa não cria nem edita (D-16).
- Técnicos, comerciais e clientes que tentem entrar veem `/sem-acesso` (403).
- O perfil vem de `users/{uid}.role`, lido em cada arranque (D-18). Não há Custom Claims.
- Uma conta desativada no Equipa (`is_active: false`) perde a sessão logo que o backoffice arranca.

## Ficheiros

| Ficheiro | Função |
|---|---|
| `context/AuthProvider.jsx` | Subscreve `onAuthStateChanged`, lê o perfil, expõe `user`, `profile`, `role`, `loading` |
| `components/RequireAuth.jsx` | Sem sessão → `/auth`, guardando a página pedida |
| `components/RequireRole.jsx` | Perfil não permitido → `/sem-acesso` |
| `components/AuthForm.jsx`, `pages/AuthPage.jsx` | Ecrã de entrada e recuperação |
| `src/layout/Header.jsx` | "Terminar sessão", com confirmação |

## Limitações

- Sem autenticação de dois fatores nem bloqueio próprio (o Firebase limita as tentativas).
- O backoffice não usa App Check; a P-02 trata só da App Guimágua (o AI Logic é chamado de lá).
