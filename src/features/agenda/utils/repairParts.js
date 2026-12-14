/**
 * Peças do orçamento técnico de uma avaria paga (D-20, passo 8), para o formulário da reparação as mostrar.
 * Não reservam stock: o stock comprometido continua a vir do serviço escolhido (D-10).
 */
const REPAIR_STATUSES = ['paid', 'repair_scheduled']

export function getRepairParts(origin) {
  if (origin?.category !== 'breakdown' || !REPAIR_STATUSES.includes(origin.quote_status)) return []
  const items = Array.isArray(origin.quote_items) ? origin.quote_items : []
  return items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item && (item.kind === 'part' || (item.kind === 'unpriced' && item.consumable_id)))
    .map(({ item, index }) => {
      const quantity = Number(item.quantity)
      return {
        key: `${index}`,
        description: String(item.description ?? '').trim() || 'Peça sem descrição',
        quantity: Number.isFinite(quantity) && quantity > 0 ? quantity : 1,
      }
    })
}
