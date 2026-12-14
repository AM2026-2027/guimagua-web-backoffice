import { useCallback, useEffect, useState } from 'react'
import { findPossibleDuplicates } from '../../../services/clientsService'
import { duplicateCriteria } from '../utils/duplicates'
import { getClientsErrorMessage } from '../utils/errors'

const EMPTY = { key: null, items: [], error: '' }

/**
 * Fichas com o mesmo telefone ou NIF da ficha aberta (possíveis duplicados). Volta a pesquisar quando o
 * telefone ou o NIF mudam, ou com `reload()` depois de corrigir um duplicado.
 */
export function useClientDuplicates(client) {
  const id = client?.id ?? null
  const phone = client?.phone ?? ''
  const nif = client?.nif ?? ''
  const [reloadToken, setReloadToken] = useState(0)
  const [result, setResult] = useState(EMPTY)

  const criteria = duplicateCriteria({ phone, nif })
  const enabled = Boolean(id) && (criteria.phones.length > 0 || Boolean(criteria.nif))
  const key = `${id}|${phone}|${nif}|${reloadToken}`

  useEffect(() => {
    if (!enabled) return undefined
    let ignore = false
    findPossibleDuplicates({ excludeId: id, ...duplicateCriteria({ phone, nif }) })
      .then((items) => {
        if (!ignore) setResult({ key, items, error: '' })
      })
      .catch((error) => {
        console.error(error)
        if (!ignore) {
          setResult({ key, items: [], error: getClientsErrorMessage(error, 'Não foi possível procurar fichas duplicadas.') })
        }
      })
    // Limpeza: uma resposta de outra ficha (ou de dados antigos) é ignorada.
    return () => {
      ignore = true
    }
  }, [enabled, id, phone, nif, key])

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])
  const current = enabled && result.key === key

  return {
    items: current ? result.items : [],
    loading: enabled && !current,
    error: current ? result.error : '',
    reload,
  }
}
