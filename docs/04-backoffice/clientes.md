# Clientes & Piscinas

**Rota:** `/clients` (`?client=<id>` abre a ficha) · **Grupo:** B · **Pasta:** `src/features/clients/` · **Serviço:** `clientsService.js` · **Requisitos:** RF-WEB01 · US01, US02 · **Decisões:** D-02, D-08, D-25 · **PR:** #8, #25, #111 · **Protótipos:** [`prototipos/clients/`](prototipos/clients/)

Fichas dos clientes e das suas piscinas. Uma ficha pode ser criada aqui ou pela App Cliente, no registo (D-08).

## Lista

| Elemento | Comportamento |
|---|---|
| Totais | Clientes ativos, Clientes inativos, Piscinas ativas; clicar filtra |
| Pesquisa | Nome (início, sem acentos), email (início), número de cliente, NIF ou telefone (com ou sem +351). Até 20 resultados |
| Ordem e páginas | Os mais recentes primeiro (`created_at` descendente), 20 por página |
| "Novo cliente" | Abre o formulário; depois de gravar abre a ficha criada (US01) |

## Ficha do cliente

- **Cabeçalho:** número de cliente, nome, contactos, NIF, morada, estado; "Editar", "Desativar"/"Reativar cliente" (com confirmação); indica se a ficha tem conta na App Cliente.
- **Possíveis fichas duplicadas** (D-25): fichas com o mesmo telefone ou NIF, cada uma com o motivo e a indicação "Com conta na App Cliente" ou "Sem conta". Quando a duplicada tem conta e esta não, o botão de passar a conta muda o `user_id` e o email da ficha duplicada para esta e inativa a duplicada, num `writeBatch`. A App Cliente passa a abrir a ficha certa.
- **Piscinas** (separadores, uma por piscina):
  - **Ficha técnica:** tipo, morada da instalação, dimensões, volume, tratamento, equipamentos instalados, notas técnicas; "Editar", "Inativar"/"Reativar";
  - **Sensor:** os valores de `pool_telemetry` e a hora do último envio;
  - **Atividade:** última leitura manual, próximas visitas e últimas intervenções;
  - "Nova piscina".

## Formulários

Campos e regras em [`../03-dados/validacoes.md`](../03-dados/validacoes.md). Em resumo:

| Ficha | Regras principais |
|---|---|
| Cliente | Nome 3–100; email obrigatório, válido e **único** (aviso "Já existe um cliente com este endereço de email."); telefone português (9 dígitos, +351 opcional); morada obrigatória; código postal `0000-000`; NIF com 9 dígitos; notas |
| Piscina | Nome opcional; tipo (skimmer, transbordo, infinita, natural, outra); morada da instalação com pelo menos 10 caracteres; dimensões `CxLxA` em metros (ex.: `12x5x1.8`); volume coerente com as dimensões; tratamento (cloro, sal, outro); equipamentos (sugestões e texto livre); notas |

O aviso de fichas duplicadas aparece na ficha, depois de gravada (não bloqueia a criação).

## Dados

| Operação | Consulta ou escrita |
|---|---|
| Lista | `clients` (+ `where is_active`) `orderBy created_at desc limit 20` |
| Totais | `getCountFromServer` dos clientes ativos e inativos e das piscinas ativas |
| Pesquisa | Prefixo em `name_lower` ou `email`; igualdade em `client_number`, `nif`, `phone` |
| Criar | `runTransaction`: `settings/counters.last_client_number + 1` e `clients/{novo}` com o número, `name_lower`, `created_at` |
| Editar, inativar | `updateDoc` com `updated_at` do servidor |
| Duplicadas | `clients where phone in [...]` e `where nif ==`, até 5 |
| Passar a conta | `writeBatch` nas duas fichas |
| Piscinas | `pools where client_id ==`; criar, editar, inativar |
| Atividade | `appointments where pool_id orderBy date desc limit n`; `pool_telemetry/{pool}`; última `pool_readings` |

## Ficheiros

- `pages/ClientsPage.jsx` (lista ou ficha pelo `?client=`).
- `components/`: `ClientsTable`, `ClientsToolbar`, `ClientsStats`, `ClientHeader`, `ClientFormModal`, `DuplicateClientsNotice`, `PoolTabs`, `PoolTechnicalCard`, `PoolFormModal`, `PoolActivityPanel`.
- `utils/`: `clientValidation.js`, `poolValidation.js`, `clientForm.js`, `poolForm.js`, `duplicates.js`, `text.js`, `sort.js`, `labels.js`, `errors.js`.

## Limitações

- Não há histórico das alterações aos equipamentos da piscina (US02, RF-WEB07).
- A unicidade do email é verificada pelo backoffice antes de gravar; não há uma regra no Firestore que a garanta.
- Os clientes não se apagam; inativar impede a entrada na App Cliente.
