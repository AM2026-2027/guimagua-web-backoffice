import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import { doc, getDoc, setDoc, updateDoc, writeBatch, collection, serverTimestamp, arrayUnion, increment, deleteField } from 'firebase/firestore'

const env = await initializeTestEnvironment({
  projectId: 'demo-guimagua',
  firestore: { rules: readFileSync(new URL('../firestore.rules.txt', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8089 },
})

async function seed() {
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    const users = {
      tech1: { role: 'technician', is_active: true },
      tech2: { role: 'technician', is_active: true },
      com1: { role: 'commercial', is_active: true },
      admin: { role: 'admin', is_active: true },
      cli: { role: 'client', is_active: true },
    }
    for (const [id, data] of Object.entries(users)) await setDoc(doc(db, 'users', id), data)
    await setDoc(doc(db, 'clients', 'c1'), { user_id: 'cli', email: 'empresa@gmail.com' })
    await setDoc(doc(db, 'pools', 'p1'), { client_id: 'c1' })
    await setDoc(doc(db, 'consumables', 'k1'), { stock_quantity: 10, projected_stock: 10 })
    await setDoc(doc(db, 'appointments', 'a1'), { tech_id: 'tech1', client_id: 'c1', pool_id: 'p1', status: 'scheduled', date: new Date() })
    await setDoc(doc(db, 'appointments', 'a2'), { tech_id: 'tech2', client_id: 'c1', pool_id: 'p1', status: 'scheduled', date: new Date() })
    await setDoc(doc(db, 'appointments', 's1'), { tech_id: 'com1', client_id: 'c1', pool_id: 'p1', status: 'scheduled', date: new Date() })
    await setDoc(doc(db, 'tickets', 't1'), { client_id: 'c1', pool_id: 'p1', category: 'breakdown', status: 'pending', quote_status: 'awaiting_diagnosis' })
  })
}

const as = (uid) => env.authenticatedContext(uid).firestore()
let failed = 0
async function check(name, expectOk, fn) {
  await seed()
  try {
    await (expectOk ? assertSucceeds(fn()) : assertFails(fn()))
    console.log(`ok    ${name}`)
  } catch (e) {
    failed++
    console.log(`FAIL  ${name}: ${e.message?.split('\n')[0]}`)
  }
}
const ts = () => serverTimestamp()

// --- P-01: técnico na visita atribuída, campos que a App Guimágua grava ---
await check('técnico inicia a sua visita', true, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { status: 'in_progress', checkin_timestamp: ts(), updated_at: ts() }))
await check('técnico marca checklist', true, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), 'checklist_results.Limpar filtro', true, 'updated_at', ts()))
await check('técnico grava notas', true, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { tech_notes: 'x', updated_at: ts() }))
await check('técnico grava consumíveis', true, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { consumables_used: [{ consumable_id: 'k1', quantity_used: 1 }], updated_at: ts() }))
await check('técnico junta foto', true, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { photo_paths: arrayUnion('appointments/a1/photos/antes.jpg'), updated_at: ts() }))
await check('técnico grava assinatura', true, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { signature_path: 'appointments/a1/signature.png', updated_at: ts() }))
await check('fecho da intervenção (batch completo)', true, () => {
  const db = as('tech1'); const b = writeBatch(db)
  b.update(doc(db, 'appointments', 'a1'), { status: 'completed', checkout_timestamp: ts(), tech_notes: 'ok', consumables_used: [{ consumable_id: 'k1', quantity_used: 1, name: 'Cloro', unit: 'kg', unit_price: 3 }], updated_at: ts() })
  b.set(doc(collection(db, 'pool_readings')), { appointment_id: 'a1', pool_id: 'p1', ph_level: 7.2, tech_id: 'tech1', timestamp: ts(), source: 'manual' })
  b.update(doc(db, 'consumables', 'k1'), { stock_quantity: increment(-1), updated_at: ts() })
  b.set(doc(collection(db, 'stock_movements')), { consumable_id: 'k1', type: 'out', quantity: 1, created_by: 'tech1', created_at: ts() })
  return b.commit()
})
await check('reporte de avaria (ticket + anomaly_reported)', true, async () => {
  await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'appointments', 'a1'), { status: 'in_progress' }))
  const db = as('tech1'); const b = writeBatch(db)
  b.set(doc(db, 'tickets', 't2'), { client_id: 'c1', pool_id: 'p1', category: 'breakdown', status: 'pending', quote_status: 'awaiting_diagnosis', reported_by: 'tech1', source_appointment_id: 'a1' })
  b.update(doc(db, 'appointments', 'a1'), { anomaly_reported: true, updated_at: ts() })
  return b.commit()
})
await check('técnico NÃO altera visita de outro técnico', false, () => updateDoc(doc(as('tech1'), 'appointments', 'a2'), { tech_notes: 'x', updated_at: ts() }))
await check('técnico NÃO muda o tech_id', false, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { tech_id: 'tech2', updated_at: ts() }))
await check('técnico NÃO muda a data', false, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { date: new Date(), updated_at: ts() }))
await check('técnico NÃO cancela', false, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { status: 'cancelled', updated_at: ts() }))
await check('técnico NÃO apaga campos fora da lista', false, () => updateDoc(doc(as('tech1'), 'appointments', 'a1'), { pool_id: deleteField() }))
await check('técnico NÃO faz check-in numa visita cancelada', false, async () => {
  await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'appointments', 'a1'), { status: 'cancelled' }))
  return updateDoc(doc(as('tech1'), 'appointments', 'a1'), { status: 'in_progress', checkin_timestamp: ts(), updated_at: ts() })
})
await check('técnico NÃO cria visitas', false, () => setDoc(doc(as('tech1'), 'appointments', 'a9'), { tech_id: 'tech1', status: 'scheduled' }))
await check('técnico continua a ler a visita de outro', true, () => getDoc(doc(as('tech1'), 'appointments', 'a2')))

// --- P-01: comercial na vistoria ---
await check('comercial inicia a vistoria', true, () => updateDoc(doc(as('com1'), 'appointments', 's1'), { status: 'in_progress', checkin_timestamp: ts(), updated_at: ts() }))
await check('comercial grava dados da vistoria', true, () => updateDoc(doc(as('com1'), 'appointments', 's1'), { 'survey.project_type': 'new_pool', 'survey.length_m': 8, updated_at: ts() }))
await check('comercial conclui a vistoria', true, () => updateDoc(doc(as('com1'), 'appointments', 's1'), { status: 'completed', checkout_timestamp: ts(), 'survey.client_wishes': 'x', updated_at: ts() }))
await check('comercial NÃO altera visita de técnico', false, () => updateDoc(doc(as('com1'), 'appointments', 'a1'), { tech_notes: 'x', updated_at: ts() }))

// --- outros perfis em appointments ---
await check('admin altera qualquer campo', true, () => updateDoc(doc(as('admin'), 'appointments', 'a1'), { tech_id: 'tech2', date: new Date() }))
await check('cliente lê a sua visita', true, () => getDoc(doc(as('cli'), 'appointments', 'a1')))
await check('cliente NÃO altera visitas', false, () => updateDoc(doc(as('cli'), 'appointments', 'a1'), { tech_notes: 'x' }))

// --- P-05: comercial sem pedidos ---
await check('comercial NÃO lê pedidos', false, () => getDoc(doc(as('com1'), 'tickets', 't1')))
await check('comercial NÃO altera pedidos', false, () => updateDoc(doc(as('com1'), 'tickets', 't1'), { status: 'responded' }))
await check('técnico continua a ler pedidos de avaria', true, () => getDoc(doc(as('tech1'), 'tickets', 't1')))
await check('cliente continua a ler o seu pedido', true, () => getDoc(doc(as('cli'), 'tickets', 't1')))
await check('admin continua a alterar pedidos', true, () => updateDoc(doc(as('admin'), 'tickets', 't1'), { status: 'responded' }))

await env.cleanup()
console.log(failed ? `\n${failed} FALHARAM` : '\nTODOS OK')
process.exit(failed ? 1 : 0)
