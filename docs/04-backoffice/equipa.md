# Equipa & Técnicos

**Rota:** `/team` · **Grupo:** B · **Pasta:** `src/features/team/` · **Serviço:** extensões em `userService.js` · **Requisitos:** RF-WEB02 · US04 · **Decisões:** D-08, D-16, D-18 · **PR:** #20, #21 · **Protótipos:** [`prototipos/team/`](prototipos/team/)

Técnicos e comerciais: as fichas, as contas de acesso à App Guimágua e a atividade do dia.

## Lista

| Elemento | Comportamento |
|---|---|
| Totais da equipa | Técnicos ativos, Comerciais ativos, Em serviço agora, Visitas agendadas hoje, Contas inativas; clicar filtra |
| Linha | Nome, username, perfil (Técnico, Comercial), especialidades, telemóvel, visitas de hoje (total, concluídas, em curso) e estado |
| Estado | **Em serviço** (tem uma visita em curso), **Disponível**, **Inativo** |
| Ações | "Novo colaborador", "Editar", "Repor palavra-passe" ("Enviar link de reposição"), "Desativar conta"/"Reativar conta" (com confirmação) |

A conta `admin` não aparece: o módulo só mostra e cria técnicos e comerciais (D-16).

## Criar um colaborador

1. O admin preenche o **nome**, o **telemóvel**, o **perfil** e as **especialidades** (obrigatório escolher pelo menos uma num técnico).
2. O **username** é sugerido a partir do nome (`utils/username.js`):
   - `primeiro.ultimo` (ex.: `bruno.castro`);
   - se já existir, `primeiro.inicial.ultimo` (ex.: `bruno.m.castro`);
   - se ainda existir, com um número (`bruno.castro2`).
3. O email da conta é derivado do username e da base configurada no `.env.local` (`VITE_STAFF_EMAIL_BASE`), no formato `<utilizador>+<username>@<domínio>`. O colaborador nunca escreve o email: entra na App com o username.
4. Uma **palavra-passe temporária** de 12 caracteres é gerada com `crypto.getRandomValues`.
5. A conta é criada numa **instância secundária do Auth** (`secondaryAuth`, persistência em memória), para a sessão do admin não mudar; a instância é logo terminada.
6. O perfil é gravado em `users/{uid}` com `role`, `username`, `phone`, `specialties`, `is_active: true` e `must_change_password: true`.
7. A palavra-passe aparece **uma única vez** ao admin (`TemporaryPasswordDialog`), que a entrega ao colaborador. Não fica guardada em lado nenhum.
8. No primeiro acesso, a App Guimágua obriga a escolher uma palavra-passe nova.

**Especialidades:** Tratamento de água e cloração; Filtração e cargas filtrantes; Bombas de calor e climatização; Domótica e automação; Deteção de fugas e canalização; Robôs aspiradores e hidráulica; Spas e hidromassagem; Segurança e coberturas automáticas. A agenda usa-as para filtrar e sugerir colaboradores.

**Repor a palavra-passe:** envia o email de reposição do Firebase para o email da conta. Como o email é um alias da caixa da empresa (`+username`), quem o recebe é a empresa, que passa o link ao colaborador.

## Regras

- O admin não pode mudar o próprio perfil nem desativar a própria conta (`AGENTS.md`).
- Desativar (`is_active: false`) impede a entrada na App Guimágua no arranque seguinte e tira o colaborador das sugestões da agenda. As visitas já marcadas mantêm-se.
- As contas não se apagam do Firebase Auth: sem o SDK de administração não é possível.

## Dados

| Operação | Consulta ou escrita |
|---|---|
| Lista | `users where role in [technician, commercial]` (lista pequena, carregada uma vez) |
| Atividade de hoje | `appointments where date in [hoje]`, agrupadas por colaborador no browser (canceladas não contam) |
| Criar | `createUserWithEmailAndPassword(secondaryAuth, …)` e `setDoc(users/{uid})` |
| Editar, desativar | `updateDoc(users/{uid})` com `updated_at` do servidor |
| Repor | `sendPasswordResetEmail` |

## Ficheiros

- `pages/TeamPage.jsx`; `components/`: `TeamTable`, `TeamToolbar`, `TeamStats`, `StaffFormModal`, `TemporaryPasswordDialog`.
- `utils/`: `username.js`, `staffValidation.js`, `staffForm.js`, `activity.js` (dia de Lisboa, estado operacional), `labels.js` (perfis, especialidades), `sort.js`, `errors.js`.
- `src/config/firebase.js` (`secondaryAuth`) e `src/services/userService.js` (ficheiros partilhados, D-08).

## Limitações

- Sem envio automático das credenciais: a palavra-passe temporária é entregue à mão.
- O ecrã depende do valor de `VITE_STAFF_EMAIL_BASE`, que tem de ser igual no backoffice e na App Guimágua.
