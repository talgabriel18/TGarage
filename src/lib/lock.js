// Blocare cu PIN (doar pe acest dispozitiv). Protejează de privirile curioase, nu de un atacator cu acces la telefonul deblocat.
const K = 'pv.pin'
const enc = new TextEncoder()
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('')
const digest = async (pin, salt) => hex(await crypto.subtle.digest('SHA-256', enc.encode(`${salt}:${pin}`)))
const read = () => { try { return JSON.parse(localStorage.getItem(K) || 'null') } catch { return null } }
export const hasPin = () => !!read()
export const pinLen = () => (read() || {}).len || 4
export async function setPin(pin) { const salt = hex(crypto.getRandomValues(new Uint8Array(8))); localStorage.setItem(K, JSON.stringify({salt, len: pin.length, h: await digest(pin, salt)})) }
export async function checkPin(pin) { const o = read(); return !!o && (await digest(pin, o.salt)) === o.h }
export const clearPin = () => { try { localStorage.removeItem(K) } catch {} }
