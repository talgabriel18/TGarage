import {useState} from 'react'
import {motion, useAnimation} from 'framer-motion'
import {checkPin, clearPin, pinLen} from '../lib/lock'
import {supabase as sb, mode} from '../lib/supabase'
import {APP} from '../brand'

export default function LockScreen({onUnlock}) {
  const len = pinLen(), [pin, setPin] = useState(''), [err, setErr] = useState(false), ctl = useAnimation()
  const press = async d => {
    if (pin.length >= len) return
    const n = pin + d; setPin(n); setErr(false)
    if (n.length === len) {
      if (await checkPin(n)) return onUnlock()
      setErr(true); ctl.start({x: [0, -12, 12, -8, 8, 0], transition: {duration: .4}}); setTimeout(() => setPin(''), 420)
    }
  }
  const forgot = async () => {
    if (mode === 'cloud') {
      if (!window.confirm('Te deconectăm și scoatem PIN-ul. Te autentifici din nou cu parola. Continui?')) return
      clearPin(); try { await sb.auth.signOut() } catch {}; onUnlock()
    } else {
      if (!window.confirm('În modul Gratuit datele sunt doar pe acest dispozitiv. Singura variantă fără PIN este ȘTERGEREA lor. Continui?')) return
      try { Object.keys(localStorage).filter(k => k.startsWith('tgarage.local.') || k === 'pv.pin').forEach(k => localStorage.removeItem(k)); indexedDB.deleteDatabase('tgarage-local') } catch {}
      window.location.reload()
    }
  }
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫']
  return <div style={{position: 'fixed', inset: 0, zIndex: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 28px calc(24px + env(safe-area-inset-bottom))'}}>
    <img src="/logo.png" className="logo big" alt={APP}/>
    <h2 style={{margin: '18px 0 4px'}}>{APP} e blocat</h2><small className="mu">Introdu PIN-ul</small>
    <motion.div animate={ctl} style={{display: 'flex', gap: 14, margin: '22px 0'}}>{Array.from({length: len}, (_, i) => <i key={i} style={{width: 14, height: 14, borderRadius: 7, background: i < pin.length ? (err ? 'var(--ur)' : 'var(--ac)') : 'var(--gbtn)', transition: 'background .15s'}}/>)}</motion.div>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 76px)', gap: 14}}>{keys.map((k, i) => k === '' ? <span key={i}/> :
      <motion.button key={i} whileTap={{scale: .9}} className="g" aria-label={k === '⌫' ? 'Șterge' : k} style={{height: 76, borderRadius: 38, fontSize: 26, padding: 0}} onClick={() => k === '⌫' ? setPin(p => p.slice(0, -1)) : press(k)}>{k}</motion.button>)}</div>
    <button className="g sm" style={{marginTop: 26}} onClick={forgot}>Ai uitat PIN-ul?</button>
  </div>
}
