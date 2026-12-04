import {CATALOG} from '../catalog'

const iso = ms => new Date(ms).toISOString().slice(0, 10)
const ago = d => iso(Date.now() - d * 864e5)
const ahead = d => iso(Date.now() + d * 864e5)

// Mașină de exemplu, ca să vezi aplicația plină de date. O ștergi oricând din ✎ Editează mașina.
export async function addDemo(sb) {
  const v = await sb.from('vehicles').insert({brand: 'Dacia', model: 'Duster (exemplu)', year: 2021, odometer: 98400, monthly_km: 1300, powertrain: 'Diesel', body: 'SUV', color: '#35507a'}).select().single()
  if (v.error) throw v.error
  const id = v.data.id
  const P = (name, odo, days) => { const c = CATALOG.find(x => x.name === name); return {vehicle_id: id, name, category: c.category, hot: c.hot, life_km: c.life_km, life_months: c.life_months, last_odo: odo, last_date: ago(days)} }
  await sb.from('vehicle_parts').insert([
    P('Ulei motor + filtru ulei (diesel)', 92000, 130), P('Filtru de aer motor', 80000, 400), P('Plăcuțe de frână față', 64000, 900), P('Lichid de frână (DOT)', 58000, 800),
    P('Amortizoare față', 20000, 1100), P('Anvelope vară', 70000, 600), P('Baterie 12V (acumulator)', 40000, 1500), P('Distribuție pe curea (+ pompă de apă)', 30000, 1400)])
  const F = (d, odo, q, pu, st) => ({vehicle_id: id, date: ago(d), odometer: odo, quantity: q, unit: 'L', price_per_unit: pu, total_cost: +(q * pu).toFixed(2), station: st, full_tank: true})
  await sb.from('fuel_logs').insert([F(160, 94600, 45, 10.4, 'Petrom'), F(130, 95400, 46, 10.5, 'OMV'), F(100, 96200, 45, 10.6, 'MOL'), F(70, 97000, 44, 10.7, 'Petrom'), F(40, 97800, 46, 10.8, 'Rompetrol'), F(6, 98400, 48, 10.9, 'OMV')])
  const S = (name, d, odo, pc, lc) => { const c = CATALOG.find(x => x.name === name); return {vehicle_id: id, part_name: name, category: c.category, date: ago(d), odometer: odo, part_cost: pc, labor_cost: lc} }
  await sb.from('maintenance_logs').insert([S('Ulei motor + filtru ulei (diesel)', 130, 92000, 180, 120), S('Filtru de aer motor', 400, 80000, 65, 0), S('Plăcuțe de frână față', 900, 64000, 210, 150)])
  await sb.from('documents').insert([{vehicle_id: id, type: 'ITP', policy_number: '', expires_on: ahead(25)}, {vehicle_id: id, type: 'RCA', policy_number: 'RO-12345', expires_on: ahead(140)}, {vehicle_id: id, type: 'Rovinieta', policy_number: '', expires_on: ahead(200)}])
  try { await sb.from('expenses').insert([{vehicle_id: id, date: ago(20), category: 'Spălătorie', amount: 35, note: ''}, {vehicle_id: id, date: ago(12), category: 'Parcare', amount: 40, note: 'Centru'}, {vehicle_id: id, date: ago(75), category: 'Asigurare', amount: 620, note: 'CASCO rată'}]) } catch {}
  return id
}
