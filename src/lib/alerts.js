import {wear, daysTo, ro, ron, durata} from './util'
import {priceKeys} from '../data'
export function computeAlerts(D) {
  const out = [], m = new Date().getMonth() + 1
  D.cars.forEach(c => {
    const n = `${c.brand} ${c.model || ''}`.trim()
    D.docs.filter(d => d.vehicle_id === c.id).forEach(d => {
      const x = daysTo(d.expires_on)
      if (x <= 30) out.push({id: 'd' + d.id, sev: x <= 7 ? 2 : 1, icon: '📄', title: `${d.type} · ${n}`, text: x < 0 ? `Expirat de ${-x} zile` : x === 0 ? 'Expiră azi' : `Expiră în ${x} zile`})
    })
    D.parts.filter(p => p.vehicle_id === c.id).forEach(p => {
      const w = wear(p, c)
      if (w.pct < .25) out.push({id: 'p' + p.id, sev: w.pct < .1 ? 2 : 1, icon: '🔧', title: `${p.name} · ${n}`, text: `~${ro(Math.round(w.rem))} km sau ${durata(w.luni)} rămase`})
    })
    const fl = D.fuel.filter(x => x.vehicle_id === c.id && x.full_tank && x.odometer).sort((a, b) => a.odometer - b.odometer), cons = []
    for (let i = 1; i < fl.length; i++) { const d = fl[i].odometer - fl[i - 1].odometer; if (d > 50 && fl[i].unit === fl[i - 1].unit) cons.push({v: Number(fl[i].quantity) / d * 100, u: fl[i].unit}) }
    if (cons.length >= 4) {
      const lc = cons[cons.length - 1], prev = cons.slice(0, -1).map(x => x.v).sort((a, b) => a - b), med = prev[Math.floor(prev.length / 2)]
      if (lc.v > med * 1.15) out.push({id: 'cs' + c.id + fl.length, sev: 1, tip: true, icon: '⛽', title: `Consum mai mare · ${n}`, text: `La ultimul plin: ${ro(lc.v)} ${lc.u}/100 km, față de ~${ro(med)} de obicei (+${Math.round((lc.v / med - 1) * 100)}%). Poate ajuta o verificare a presiunii din anvelope și a filtrului de aer.`})
    }
    const amt = x => 'total_cost' in x ? Number(x.total_cost) : 'amount' in x ? Number(x.amount) : Number(x.part_cost) + Number(x.labor_cost)
    const mk = k => { const d = new Date(new Date().getFullYear(), new Date().getMonth() - k, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') }
    const sums = {}; [...D.fuel, ...D.logs, ...(D.exp || [])].filter(x => x.vehicle_id === c.id).forEach(x => { const k = x.date.slice(0, 7); sums[k] = (sums[k] || 0) + amt(x) })
    const base = [1, 2, 3].map(k => sums[mk(k)] || 0).filter(x => x > 0), now0 = sums[mk(0)] || 0, avg = base.reduce((a, b) => a + b, 0) / (base.length || 1)
    if (base.length >= 2 && now0 > 200 && now0 > 1.6 * avg) out.push({id: 'sp' + c.id + mk(0), sev: 0, tip: true, icon: '💸', title: `Cheltuieli mari luna aceasta · ${n}`, text: `${ron(now0)} față de ~${ron(avg)} în lunile trecute.`})
    const last = [...D.fuel, ...D.logs].filter(x => x.vehicle_id === c.id).map(x => x.date).sort().pop()
    if (last) { const g = Math.floor((Date.now() - new Date(last)) / 864e5); if (g > 45) out.push({id: 'k' + c.id, sev: 0, icon: '📍', title: n, text: `Ultima înregistrare acum ${g} zile. Actualizează kilometrii.`}) }
    if ((m >= 10 && m <= 11) || (m >= 3 && m <= 4)) out.push({id: 'a' + c.id + m, sev: 0, icon: '🛞', title: n, text: m >= 10 ? 'Sezon rece: verifică anvelopele de iarnă' : 'Sezon cald: verifică anvelopele de vară'})
  })
  try {
    if (D.cars.length && localStorage.getItem('tgarage.mode') === 'local') {
      const lb = localStorage.getItem('pv.backup'), days = lb ? Math.floor((Date.now() - new Date(lb)) / 864e5) : null
      if (days === null || days > 30) out.push({id: 'bk' + (days === null ? 'x' : Math.floor(days / 30)), sev: 1, tip: true, icon: '💾', title: 'Fă un backup', text: days === null ? 'Datele sunt doar pe acest telefon. Exportă o copie din Acte → Backup JSON.' : `Ultimul backup e de acum ${days} zile. Exportă o copie nouă din Acte.`})
    }
  } catch {}
  const rel = new Set(D.cars.flatMap(c => priceKeys(c.powertrain)))
  Object.entries(D.pdates).forEach(([k, d]) => { if (rel.has(k) && (Date.now() - new Date(d)) / 864e5 > 14) out.push({id: 'pr' + k, sev: 0, icon: '⛽', title: `Preț ${k}`, text: 'Nu a fost actualizat de peste 14 zile'}) })
  return out.sort((a, b) => b.sev - a.sev)
}
