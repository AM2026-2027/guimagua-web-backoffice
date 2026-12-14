import { compact } from './text'

// Fichas que podem ser a mesma pessoa (ex.: o cliente registou-se na App Cliente com outro email e a app
// criou uma ficha nova). O email é a única chave de ligação à conta porque é verificado; o telefone e o NIF
// servem só para o administrador encontrar e corrigir os duplicados.

/** Variantes do telefone como pode estar guardado: com e sem o indicativo +351. */
export function phoneVariants(phone = '') {
  const packed = compact(phone)
  if (!packed) return []
  const national = packed.replace(/^(?:\+|00)351/, '')
  return /^\d{9}$/.test(national) ? [national, `+351${national}`] : [packed]
}

/** Critérios da pesquisa de duplicados para uma ficha ou um formulário. */
export function duplicateCriteria(client) {
  return { phones: phoneVariants(client?.phone), nif: compact(client?.nif ?? '') }
}

/** Identifica os critérios usados numa pesquisa, para não repetir o aviso com os mesmos dados. */
export function duplicateSignature(client) {
  const { phones, nif } = duplicateCriteria(client)
  return `${phones.join(',')}|${nif}`
}

/** O que coincide entre as duas fichas: 'phone' e/ou 'nif'. */
export function duplicateReasons(client, other) {
  const reasons = []
  const phones = phoneVariants(client?.phone)
  if (phones.length > 0 && phones.includes(compact(other?.phone ?? ''))) reasons.push('phone')
  const nif = compact(client?.nif ?? '')
  if (nif && nif === compact(other?.nif ?? '')) reasons.push('nif')
  return reasons
}

const REASON_LABELS = { phone: 'telefone', nif: 'NIF' }

/** "Mesmo telefone", "Mesmo NIF" ou "Mesmo telefone e NIF". */
export function formatReasons(reasons) {
  if (reasons.length === 0) return ''
  return `Mesmo ${reasons.map((reason) => REASON_LABELS[reason]).join(' e ')}`
}

/**
 * Só se passa a conta da App para esta ficha quando ela ainda não tem conta e a duplicada tem: assim
 * nunca se tira uma conta a uma ficha que já a tinha.
 */
export function canMoveAppAccount(target, duplicate) {
  return Boolean(target && duplicate && target.id !== duplicate.id && !target.user_id && duplicate.user_id)
}
