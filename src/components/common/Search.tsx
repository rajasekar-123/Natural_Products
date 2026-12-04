import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { useProductStore } from '@/stores/productStore'
import { useTo, useDebounced } from '@/hooks'
import { queryProducts, defaultFilters, minPrice } from '@/services/mock/productService'
import { ProductImage } from './ProductImage'
import { inr } from '@/utils'
import { Modal } from './ui'

export function SearchBox({ onDone, autoFocus, className = '' }: { onDone?: () => void; autoFocus?: boolean; className?: string }) {
  const [q, setQ] = useState(''); const [open, setOpen] = useState(false); const [hi, setHi] = useState(-1)
  const dq = useDebounced(q, 120); const products = useProductStore((s) => s.products); const nav = useNavigate(); const to = useTo(); const ref = useRef<HTMLDivElement>(null)
  const res = dq.trim() ? queryProducts(products, { ...defaultFilters, q: dq }).slice(0, 6) : []
  useEffect(() => { const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }; document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  const submit = (text = q) => { if (!text.trim()) return; setOpen(false); onDone?.(); nav(to(`/shop?q=${encodeURIComponent(text.trim())}`)) }
  const pick = (slug: string) => { setOpen(false); onDone?.(); setQ(''); nav(to(`/product/${slug}`)) }
  return (
    <div ref={ref} className={`relative ${className}`} role="search">
      <form onSubmit={(e) => { e.preventDefault(); hi >= 0 && res[hi] ? pick(res[hi].slug) : submit() }}>
        <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
        <input autoFocus={autoFocus} className="input pl-10 pr-9" role="combobox" aria-expanded={open && res.length > 0} aria-controls="search-list" aria-label="Search products" placeholder="Search seeds, nuts, powders…" value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(-1) }} onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(res.length - 1, h + 1)) } if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(-1, h - 1)) } if (e.key === 'Escape') setOpen(false) }} />
        {q && <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1"><X size={15} /></button>}
      </form>
      {open && dq.trim() && (
        <ul id="search-list" role="listbox" className="absolute z-50 mt-1 w-full card shadow-2xl overflow-hidden">
          {res.length === 0 ? <li className="p-4 text-sm text-muted">No matches for “{dq}”. Try “seeds” or “almond”.</li> : res.map((p, i) => (
            <li key={p.id} role="option" aria-selected={i === hi}><button onClick={() => pick(p.slug)} className={`flex w-full items-center gap-3 p-2.5 text-left hover:bg-line/40 ${i === hi ? 'bg-line/50' : ''}`}>
              <span className="h-10 w-10 shrink-0 overflow-hidden rounded"><ProductImage product={p} /></span><span className="flex-1 text-sm">{p.name}</span><span className="text-sm font-semibold text-primary">{inr(minPrice(p))}</span></button></li>))}
          {res.length > 0 && <li><button onClick={() => submit()} className="w-full p-2.5 text-sm text-primary font-semibold hover:bg-line/40">See all results for “{dq}”</button></li>}
        </ul>)}
    </div>
  )
}

export const SearchOverlay = ({ open, onClose }: { open: boolean; onClose: () => void }) => (
  <Modal open={open} onClose={onClose} title="Search"><div className="p-5 min-h-[320px]"><SearchBox autoFocus onDone={onClose} /></div></Modal>
)
