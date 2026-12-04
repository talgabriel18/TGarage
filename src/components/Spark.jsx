export default function Spark({points, h = 56}) {
  if (!points || points.length < 3) return null
  const W = 300, mn = Math.min(...points), mx = Math.max(...points), r = mx - mn || 1
  const xy = points.map((v, i) => [4 + i / (points.length - 1) * (W - 8), h - 8 - (v - mn) / r * (h - 16)])
  const last = xy[xy.length - 1]
  return <svg viewBox={`0 0 ${W} ${h}`} width="100%" height={h} role="img" aria-label="Evoluția prețului" style={{display: 'block'}}>
    <polyline points={xy.map(p => p.join(',')).join(' ')} fill="none" stroke="var(--ac)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx={last[0]} cy={last[1]} r="5" fill="var(--ac)"/></svg>
}
