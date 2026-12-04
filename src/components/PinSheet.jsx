import {useState} from 'react'
import {motion} from 'framer-motion'
import {hasPin, setPin, checkPin, clearPin} from '../lib/lock'

export default function PinSheet({onClose}) {
  const [has, setHas] = useState(hasPin()), [cur, setCur] = useState(''), [a, setA] = useState(''), [b, setB] = useState(''), [msg, setMsg] = useState('')
  const num = set => ({type: 'password', inputMode: 'numeric', maxLength: 6, onChange: e => set(e.target.value.replace(/\D/g, ''))})
  const save = async () => {
    if (has && !(await checkPin(cur))) return setMsg('PIN-ul curent nu e corect.')
    if (!/^\d{4,6}$/.test(a)) return setMsg('Alege 4–6 cifre.')
    if (a !== b) return setMsg('PIN-urile nu coincid.')
    await setPin(a); setHas(true); setCur(''); setA(''); setB(''); setMsg('PIN salvat ✓')
  }
  const off = async () => { if (!(await checkPin(cur))) return setMsg('PIN-ul curent nu e corect.'); clearPin(); setHas(false); setCur(''); setMsg('Blocarea a fost oprită.') }
  return <>
    <div className="bk" onClick={onClose}/>
    <motion.div className="sheet" initial={{y: '100%'}} animate={{y: 0}} transition={{type: 'spring', stiffness: 260, damping: 28}}>
      <div className="row"><h2 style={{margin: 0}}>Blocare cu PIN</h2><button className="g" aria-label="Închide" onClick={onClose}>✕</button></div>
      <p className="mu" style={{margin: '8px 0 14px'}}>Aplicația cere PIN-ul la deschidere și după ce stă 30 de secunde în fundal. PIN-ul rămâne doar pe acest dispozitiv. Protejează de privirile curioase, nu de cineva care are acces la telefonul deblocat.</p>
      {has && <input placeholder="PIN curent" value={cur} {...num(setCur)}/>}
      <input placeholder={has ? 'PIN nou (4–6 cifre)' : 'Alege un PIN (4–6 cifre)'} value={a} {...num(setA)}/>
      <input placeholder="Repetă PIN-ul" value={b} {...num(setB)}/>
      {msg && <p className="mu" style={{margin: '8px 0 0'}}>{msg}</p>}
      <div className="grid" style={{marginTop: 12}}><button onClick={save}>{has ? 'Schimbă PIN-ul' : 'Activează'}</button>{has && <button className="g" onClick={off}>Oprește blocarea</button>}</div>
    </motion.div></>
}
