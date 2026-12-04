import {useState} from 'react'
import {motion} from 'framer-motion'
import {dt} from '../lib/util'

const LISTS = {
  itp: {t: 'Înainte de ITP', icon: '🛠️', items: ['Faruri, stopuri, semnalizatoare și lumina de mers înapoi funcționează', 'Ștergătoare și lichid de parbriz', 'Anvelope: uzură (minimum 1,6 mm) și presiune', 'Frâne: plăcuțe, discuri, lichid, frână de mână', 'Direcție și suspensie: fără jocuri sau zgomote', 'Parbriz fără crăpături în câmpul vizual', 'Centuri de siguranță și închideri uși', 'Fără fum excesiv și fără scurgeri de ulei', 'Trusă medicală, triunghi reflectorizant și stingător valabil', 'Acte la tine: talon, RCA valabil, buletin']},
  drum: {t: 'Înainte de un drum lung', icon: '🧳', items: ['Nivel ulei și lichid de răcire', 'Lichid de frână și de parbriz', 'Presiune în anvelope (și la roata de rezervă)', 'Lumini și ștergătoare', 'Baterie și cabluri de pornire', 'Rovinieta valabilă', 'Plin făcut sau încărcare completă, cu stațiile de pe traseu', 'Acte și asigurare la zi', 'Trusă, triunghi și vestă reflectorizantă', 'Geamuri și oglinzi curate']},
}
const key = (l, id) => `pv.chk.${l}.${id}`
const load = (l, id) => { try { return JSON.parse(localStorage.getItem(key(l, id)) || 'null') || {items: {}, at: null} } catch { return {items: {}, at: null} } }

export default function Checklist({car, onClose}) {
  const [k, setK] = useState(null), [st, setSt] = useState({items: {}, at: null})
  const open = l => { setK(l); setSt(load(l, car.id)) }
  const put = n => { setSt(n); try { localStorage.setItem(key(k, car.id), JSON.stringify(n)) } catch {} }
  const toggle = i => put({items: {...st.items, [i]: !st.items[i]}, at: new Date().toISOString()})
  const L = k && LISTS[k], done = L ? L.items.filter((_, i) => st.items[i]).length : 0
  return <>
    <div className="bk" onClick={onClose}/>
    <motion.div className="sheet" initial={{y: '100%'}} animate={{y: 0}} transition={{type: 'spring', stiffness: 260, damping: 28}}>
      <div className="row">{k ? <button className="g sm" onClick={() => setK(null)}>‹ Înapoi</button> : <h2 style={{margin: 0}}>Liste de verificare</h2>}<button className="g" aria-label="Închide" onClick={onClose}>✕</button></div>
      {!k && <div style={{display: 'grid', gap: 12, marginTop: 12}}>{Object.entries(LISTS).map(([l, v]) => { const s = load(l, car.id), n = v.items.filter((_, i) => s.items[i]).length
        return <button key={l} className="g" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', padding: '16px 18px'}} onClick={() => open(l)}><span>{v.icon} {v.t}<br/><small className="mu">{n} din {v.items.length}{s.at ? ` · ${dt(s.at)}` : ''}</small></span><span className="mu">›</span></button> })}
        <small className="mu">Liste orientative, pentru {car.brand} {car.model}. Cerințele ITP se pot schimba: verifică la RAR.</small></div>}
      {L && <>
        <h2 style={{margin: '14px 0 6px'}}>{L.icon} {L.t}</h2>
        <div className="bar" style={{marginBottom: 6}}><i style={{width: `${done / L.items.length * 100}%`, background: 'var(--ok)', transition: 'width .3s'}}/></div>
        <small className="mu">{done} din {L.items.length} bifate</small>
        {L.items.map((x, i) => <label key={i} className="row" style={{padding: '12px 0', borderBottom: '1px solid var(--bd)', gap: 14, alignItems: 'flex-start'}}><span style={{flex: 1, opacity: st.items[i] ? .55 : 1, textDecoration: st.items[i] ? 'line-through' : 'none'}}>{x}</span><input type="checkbox" className="switch" checked={!!st.items[i]} onChange={() => toggle(i)}/></label>)}
        <button className="g w" style={{marginTop: 14}} onClick={() => put({items: {}, at: null})}>Resetează lista</button></>}
    </motion.div></>
}
