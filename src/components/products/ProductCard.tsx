import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Eye, ShoppingBag, Plus, Minus } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Product } from '@/types'
import { ProductImage } from '@/components/common/ProductImage'
import { Stars, Modal, Qty } from '@/components/common/ui'
import { useDesign, useTo, toast } from '@/hooks'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useCartStore } from '@/stores/cartStore'
import { availableOf } from '@/stores/productStore'
import { addToCart, firstAvailableVariant } from '@/services/mock/cartService'
import { inr, pct, cn } from '@/utils'
import { useNavigate } from 'react-router-dom'

export function WishBtn({ id, className = '' }: { id: string; className?: string }) {
  const on = useWishlistStore((s) => s.ids.includes(id)); const toggle = useWishlistStore((s) => s.toggle)
  return (
    <button aria-label={on ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={on} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toast(toggle(id) ? 'Added to wishlist' : 'Removed from wishlist', 'info') }}
      className={cn('h-9 w-9 rounded-full bg-white/90 text-ink shadow flex items-center justify-center hover:scale-110 transition', className)}>
      <Heart size={17} className={on ? 'fill-red-600 text-red-600' : ''} />
    </button>
  )
}

export function ProductCard({ p }: { p: Product }) {
  const design = useDesign(); const to = useTo(); const [qv, setQv] = useState(false)
  const v = firstAvailableVariant(p); const out = p.variants.every((x) => availableOf(x) === 0)
  const d = pct(v.price, v.mrp)
  const multi = p.variants.length > 1
  return (
    <motion.article whileHover={{ y: design === 'organic' ? -4 : 0 }} className={cn('group relative flex flex-col h-full', design === 'organic' ? 'bg-surface rounded-theme-lg p-3 shadow-sm hover:shadow-lg transition-shadow' : 'bg-transparent')}>
      <div className={cn('relative aspect-square overflow-hidden', design === 'organic' ? 'rounded-theme' : 'gold-border bg-surface')}>
        <Link to={to(`/product/${p.slug}`)} aria-label={p.name}><div className="h-full w-full transition-transform duration-700 group-hover:scale-105"><ProductImage product={p} view={0} /></div></Link>
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {out && <span className="badge bg-ink text-bg">Out of stock</span>}
          {d > 0 && !out && <span className="badge bg-red-700 text-white">{d}% OFF</span>}
          {p.freeShipTN && <span className="badge bg-accent text-ink">Free shipping TN</span>}
          {p.isNew && !p.freeShipTN && <span className="badge bg-primary text-onprimary">New</span>}
        </div>
        <div className="absolute top-2 right-2 flex flex-col gap-2"><WishBtn id={p.id} />
          <button aria-label={`Quick view ${p.name}`} onClick={() => setQv(true)} className="h-9 w-9 rounded-full bg-white/90 shadow flex items-center justify-center opacity-100 md:opacity-0 group-hover:opacity-100 focus:opacity-100 transition"><Eye size={17} /></button></div>
        {design === 'royal' && !out && (
          <button onClick={() => (multi ? setQv(true) : addToCart(p, v.id))} className="absolute inset-x-0 bottom-0 bg-primary/95 text-onprimary text-xs uppercase tracking-widest py-3 translate-y-full group-hover:translate-y-0 focus:translate-y-0 transition-transform hidden md:block">Add to cart</button>)}
      </div>
      <div className={cn('flex-1 flex flex-col pt-3', design === 'royal' && 'text-center')}>
        <p className="text-[11px] uppercase tracking-widest text-muted">{p.category.replace(/-/g, ' ')}</p>
        <Link to={to(`/product/${p.slug}`)} className="font-head text-base md:text-lg leading-snug hover:text-primary mt-0.5">{p.name}</Link>
        <div className={cn('mt-1', design === 'royal' && 'flex justify-center')}><Stars value={p.rating} count={p.reviewCount} /></div>
        <div className={cn('mt-2 flex items-baseline gap-2', design === 'royal' && 'justify-center')}>
          <span className="font-bold text-primary">{multi && <span className="text-xs font-normal text-muted">From </span>}{inr(v.price)}</span>
          {v.mrp && <span className="text-xs text-muted line-through">{inr(v.mrp)}</span>}
        </div>
        {design === 'organic' && (
          <button disabled={out} onClick={() => (multi ? setQv(true) : addToCart(p, v.id))} className="btn btn-primary mt-3 w-full btn-sm"><ShoppingBag size={15} /> {out ? 'Sold out' : multi ? 'Choose size' : 'Add to cart'}</button>)}
        {design === 'royal' && <button disabled={out} onClick={() => (multi ? setQv(true) : addToCart(p, v.id))} className="md:hidden btn btn-outline btn-sm mt-3">{out ? 'Sold out' : 'Add to cart'}</button>}
      </div>
      <QuickView p={p} open={qv} onClose={() => setQv(false)} />
    </motion.article>
  )
}

export function QuickView({ p, open, onClose }: { p: Product; open: boolean; onClose: () => void }) {
  const to = useTo(); const nav = useNavigate()
  const [vid, setVid] = useState(firstAvailableVariant(p).id); const [qty, setQty] = useState(1)
  const v = p.variants.find((x) => x.id === vid) ?? p.variants[0]; const avail = availableOf(v)
  return (
    <Modal open={open} onClose={onClose} title={`Quick view — ${p.name}`} wide>
      <div className="grid md:grid-cols-2 gap-6 p-5">
        <div className="aspect-square overflow-hidden rounded-theme"><ProductImage product={p} /></div>
        <div>
          <h3 className="font-head text-2xl">{p.name}</h3><div className="mt-1"><Stars value={p.rating} count={p.reviewCount} /></div>
          <p className="mt-3 text-sm text-muted">{p.short}</p>
          <div className="mt-3 flex items-baseline gap-2"><span className="text-2xl font-bold text-primary">{inr(v.price)}</span>{v.mrp && <span className="text-sm line-through text-muted">{inr(v.mrp)}</span>}</div>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Weight">
            {p.variants.map((x) => <button key={x.id} role="radio" aria-checked={x.id === vid} disabled={availableOf(x) === 0} onClick={() => { setVid(x.id); setQty(1) }} className={cn('px-3 py-2 text-sm border rounded-theme disabled:opacity-40 disabled:line-through', x.id === vid ? 'border-primary bg-primary text-onprimary' : 'border-line')}>{x.label}</button>)}
          </div>
          <p className={cn('mt-3 text-xs', avail > 0 ? 'text-emerald-700' : 'text-red-700')}>{avail > 0 ? (avail <= 10 ? `Only ${avail} left` : 'In stock') : 'Out of stock'}</p>
          <div className="mt-4 flex items-center gap-3"><Qty value={qty} onChange={setQty} max={Math.max(1, avail)} />
            <button className="btn btn-primary flex-1" disabled={avail === 0} onClick={() => { if (addToCart(p, v.id, qty)) onClose() }}>Add to cart</button></div>
          <button className="btn btn-outline w-full mt-2" onClick={() => { onClose(); nav(to(`/product/${p.slug}`)) }}>View full details</button>
        </div>
      </div>
    </Modal>
  )
}
// keep icon imports referenced for tree-shaking clarity
void Plus; void Minus; void useCartStore
