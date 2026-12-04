import { memo } from 'react'
import type { Product } from '@/types'

// Locally generated product artwork (no remote images → never broken). Real photography replaces this in production;
// uploaded images from the admin panel (product.images) take precedence.
function prng(seed: number) { let s = seed || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647) }
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const shade = (hex: string, amt: number) => { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.min(255, v + amt)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})` }

function Grains({ kind, color, rnd, x, y, w, h, n }: { kind: string; color: string; rnd: () => number; x: number; y: number; w: number; h: number; n: number }) {
  return <>{Array.from({ length: n }).map((_, i) => {
    const cx = x + rnd() * w; const cy = y + rnd() * h; const r = rnd() * 360; const sz = kind === 'nut' ? 9 : kind === 'fruit' ? 8 : kind === 'powder' ? 2.2 : 5
    const sh = (rnd() - 0.5) * 36
    return kind === 'powder'
      ? <circle key={i} cx={cx} cy={cy} r={sz * (0.5 + rnd())} fill={shade(color, sh)} opacity={0.85} />
      : <ellipse key={i} cx={cx} cy={cy} rx={sz * (kind === 'seed' ? 1 : 1.2)} ry={sz * (kind === 'seed' ? 0.55 : 0.8)} transform={`rotate(${r} ${cx} ${cy})`} fill={shade(color, sh)} stroke={shade(color, -40)} strokeWidth={0.5} />
  })}</>
}

function Pouch({ p, rnd }: { p: Pick<Product, 'name' | 'color' | 'kind' | 'comboItems'>; rnd: () => number }) {
  const words = p.name.replace(/\(.*\)/, '').replace('—', '').split(' ').filter(Boolean)
  const lines = [words.slice(0, 2).join(' '), words.slice(2, 4).join(' ')].filter(Boolean)
  return (
    <g>
      <path d="M95 70 Q100 55 120 58 L280 58 Q300 55 305 70 L318 330 Q320 352 298 355 L102 355 Q80 352 82 330 Z" fill="#f4efe0" stroke="#d8cfb4" strokeWidth="2" />
      <path d="M95 70 L305 70" stroke="#d8cfb4" strokeWidth="2" strokeDasharray="4 4" />
      <rect x="112" y="90" width="176" height="150" rx="6" fill="#064E3B" />
      <rect x="118" y="96" width="164" height="138" rx="3" fill="none" stroke="#C9A84C" strokeWidth="1.2" />
      <path d="M200 106c10 3 13 13 7 21-3 4-7 6-7 6s-4-2-7-6c-6-8-3-18 7-21z" fill="#C9A84C" />
      <text x="200" y="158" textAnchor="middle" fontFamily="Georgia,serif" fontSize="11" fill="#C9A84C" letterSpacing="2">NAYAM NATURALS</text>
      {lines.map((l, i) => <text key={i} x="200" y={186 + i * 22} textAnchor="middle" fontFamily="Georgia,serif" fontSize="20" fontWeight="700" fill="#FAF7EF">{l}</text>)}
      <text x="200" y="226" textAnchor="middle" fontSize="8" fill="#FAF7EF" letterSpacing="2">NATURAL • PURE • HERBAL</text>
      <rect x="112" y="252" width="176" height="86" rx="6" fill="#fffdf6" opacity="0.7" />
      {p.kind === 'combo' || p.kind === 'hamper'
        ? ['#6f8f2e', '#3a3a3a', '#b99a3b', '#8b5a2b', '#e8dcc0'].map((c, i) => <circle key={i} cx={134 + i * 33} cy={295} r={14} fill={c} stroke="#0003" />)
        : <Grains kind={p.kind} color={p.color} rnd={rnd} x={120} y={258} w={160} h={74} n={p.kind === 'powder' ? 90 : 32} />}
    </g>
  )
}

export const ProductImage = memo(function ProductImage({ product, view = 0, className = '' }: { product: Pick<Product, 'id' | 'name' | 'color' | 'kind' | 'images' | 'comboItems'>; view?: number; className?: string }) {
  const custom = product.images?.[view] ?? (view > 0 ? undefined : undefined)
  if (product.images?.length) return <img src={product.images[view % product.images.length]} alt={`${product.name} product photo`} loading="lazy" decoding="async" className={`w-full h-full object-cover ${className}`} />
  const rnd = prng(hash(product.id) + view * 97)
  const bgs = ['#f3ecd9', '#e6ecd9', '#efe4d2', '#e9efe9']
  const bg = bgs[(hash(product.id) + view) % bgs.length]
  void custom
  return (
    <svg viewBox="0 0 400 400" role="img" aria-label={`${product.name} — illustrative product image`} className={`w-full h-full ${className}`} preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="400" fill={bg} />
      <ellipse cx="200" cy="372" rx="130" ry="12" fill="#00000012" />
      {view % 4 === 0 && <Pouch p={product} rnd={rnd} />}
      {view % 4 === 1 && (<g><ellipse cx="200" cy="260" rx="150" ry="70" fill="#8a6a3e" /><ellipse cx="200" cy="250" rx="140" ry="62" fill="#b58f5a" /><ellipse cx="200" cy="240" rx="125" ry="52" fill="#fff8e6" />
        {product.kind === 'combo' || product.kind === 'hamper' ? ['#6f8f2e', '#3a3a3a', '#b99a3b', '#8b5a2b', '#e8dcc0'].map((c, i) => <Grains key={i} kind="seed" color={c} rnd={rnd} x={95 + i * 38} y={205} w={55} h={70} n={14} />) : <Grains kind={product.kind} color={product.color} rnd={rnd} x={85} y={196} w={230} h={86} n={product.kind === 'powder' ? 260 : 70} />}</g>)}
      {view % 4 === 2 && <Grains kind={product.kind === 'powder' ? 'powder' : product.kind === 'combo' || product.kind === 'hamper' ? 'seed' : product.kind} color={product.color} rnd={rnd} x={30} y={40} w={340} h={320} n={product.kind === 'powder' ? 700 : 90} />}
      {view % 4 === 3 && (<g><path d="M60 330 Q200 250 340 330 L340 380 L60 380Z" fill="#c9b98a" opacity=".6" /><path d="M300 60c30 10 40 45 20 75-10 15-25 22-25 22s-15-7-25-22c-20-30-10-65 20-75z" fill="#4d7a2c" opacity=".35" /><g transform="scale(.62) translate(120 110)"><Pouch p={product} rnd={rnd} /></g></g>)}
    </svg>
  )
})
