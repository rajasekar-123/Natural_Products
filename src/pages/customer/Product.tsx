import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Heart, Share2, MessageCircle, Truck, ZoomIn, Check } from 'lucide-react'
import { Crumbs, Qty, Stars, Skel, Modal, DemoTag } from '@/components/common/ui'
import { ProductImage } from '@/components/common/ProductImage'
import { previewWhatsApp } from '@/components/common/WhatsApp'
import { ProductCard } from '@/components/products/ProductCard'
import { FaqList } from '@/components/common/HomeSections'
import NotFound from './NotFound'
import { useProductStore, availableOf } from '@/stores/productStore'
import { useContentStore } from '@/stores/contentStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useCartStore } from '@/stores/cartStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { addToCart, firstAvailableVariant } from '@/services/mock/cartService'
import { checkPincode, type PincodeResult, etaDate } from '@/services/mock/shippingService'
import { useSeo, useSimLoad, useTo, toast } from '@/hooks'
import { inr, pct, fmtDate, WA_TEMPLATES, cn } from '@/utils'

export default function ProductPage() {
  const { slug } = useParams(); const nav = useNavigate(); const to = useTo()
  const products = useProductStore((s) => s.products); const p = products.find((x) => x.slug === slug && (x.visible || true))
  const loading = useSimLoad(slug, 350)
  const reviews = useContentStore((s) => s.reviews).filter((r) => r.productId === p?.id)
  const settings = useSettingsStore((s) => s.settings); const wished = useWishlistStore((s) => (p ? s.ids.includes(p.id) : false)); const toggleWish = useWishlistStore((s) => s.toggle)
  const { recent, viewed } = useCartStore()
  const [vid, setVid] = useState(''); const [qty, setQty] = useState(1); const [view, setView] = useState(0); const [zoom, setZoom] = useState(false); const [pos, setPos] = useState('50% 50%')
  const [pin, setPin] = useState(''); const [pr, setPr] = useState<PincodeResult | null>(null); const [checking, setChecking] = useState(false); const [tab, setTab] = useState('ingredients')
  useEffect(() => { if (p) { setVid(firstAvailableVariant(p).id); setQty(1); setView(0); setPr(null); viewed(p.id) } }, [p?.id])
  useSeo(p ? p.name : 'Product', p?.short, p && { '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: `${p.short} (Demo placeholder data)`, offers: { '@type': 'Offer', priceCurrency: 'INR', price: p.variants[0].price, availability: 'https://schema.org/InStock' } })
  if (!p) return <NotFound />
  if (loading) return <div className="container-x py-10 grid md:grid-cols-2 gap-10"><Skel className="aspect-square" /><div className="space-y-4"><Skel className="h-10 w-3/4" /><Skel className="h-6 w-1/3" /><Skel className="h-40" /></div></div>
  const v = p.variants.find((x) => x.id === vid) ?? p.variants[0]; const avail = availableOf(v); const d = pct(v.price, v.mrp)
  const related = products.filter((x) => x.visible && x.category === p.category && x.id !== p.id).concat(products.filter((x) => x.visible && x.bestseller && x.category !== p.category)).slice(0, 4)
  const recents = recent.filter((id) => id !== p.id).map((id) => products.find((x) => x.id === id)).filter((x): x is NonNullable<typeof x> => !!x && x.visible).slice(0, 4)
  const share = async () => { const url = location.href; try { if (navigator.share) await navigator.share({ title: p.name, url }); else { await navigator.clipboard.writeText(url); toast('Product link copied') } } catch { /* cancelled */ } }
  const check = async () => { setChecking(true); setPr(await checkPincode(pin, settings)); setChecking(false) }
  const info: Record<string, string> = { ingredients: p.ingredients, nutrition: p.nutrition, storage: p.storage, usage: p.usage, allergens: p.allergens }
  const catLabel = p.category.replace(/-/g, ' ')
  return (
    <div className="container-x pb-12">
      <Crumbs items={[{ label: 'Shop', to: '/shop' }, { label: catLabel, to: `/shop?cat=${p.category}` }, { label: p.name }]} />
      <div className="grid md:grid-cols-2 gap-8 lg:gap-14">
        <div>
          <div className="relative aspect-square overflow-hidden bg-surface border border-line rounded-theme cursor-zoom-in" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setPos(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`) }} onMouseLeave={() => setPos('50% 50%')} onClick={() => setZoom(true)}>
            <div className="h-full w-full transition-transform duration-200 hover:scale-150" style={{ transformOrigin: pos }}><ProductImage product={p} view={view} /></div>
            <span className="absolute right-3 bottom-3 bg-white/90 rounded-full p-2"><ZoomIn size={16} /></span>
            {d > 0 && <span className="absolute left-3 top-3 badge bg-red-700 text-white">{d}% OFF</span>}
          </div>
          <div className="grid grid-cols-4 gap-3 mt-3">{[0, 1, 2, 3].map((i) => <button key={i} aria-label={`Show image ${i + 1}`} aria-pressed={view === i} onClick={() => setView(i)} className={cn('aspect-square overflow-hidden border-2 rounded-theme', view === i ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100')}><ProductImage product={p} view={i} /></button>)}</div>
          <p className="text-[11px] text-muted mt-2">Illustrative product artwork — final photography to be supplied.</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-accent font-semibold capitalize">{catLabel}</p>
          <h1 className="text-3xl md:text-4xl mt-1">{p.name}</h1>
          <div className="mt-2 flex items-center gap-3"><Stars value={p.rating} count={p.reviewCount} /><DemoTag>Demo rating</DemoTag></div>
          <p className="mt-4 text-muted">{p.description}</p>
          {p.comboItems && <ul className="mt-4 grid sm:grid-cols-2 gap-1.5 text-sm">{p.comboItems.map((c) => <li key={c} className="flex gap-2"><Check size={16} className="text-primary" />{c}</li>)}</ul>}
          <div className="mt-5 flex items-baseline gap-3"><span className="text-3xl font-bold text-primary">{inr(v.price)}</span>{v.mrp && <span className="text-lg line-through text-muted">{inr(v.mrp)}</span>}{p.freeShipTN && <span className="badge bg-accent text-ink">Free shipping across Tamil Nadu</span>}</div>
          <fieldset className="mt-5"><legend className="label">Weight</legend><div className="flex flex-wrap gap-2" role="radiogroup">{p.variants.map((x) => <button key={x.id} role="radio" aria-checked={x.id === vid} disabled={availableOf(x) === 0} onClick={() => { setVid(x.id); setQty(1) }} className={cn('px-4 py-2.5 text-sm border rounded-theme disabled:opacity-40 disabled:line-through', x.id === vid ? 'bg-primary text-onprimary border-primary' : 'border-line bg-surface hover:border-primary')}>{x.label} · {inr(x.price)}</button>)}</div></fieldset>
          <p className={cn('mt-3 text-sm font-medium', avail > 10 ? 'text-emerald-700' : avail > 0 ? 'text-amber-700' : 'text-red-700')}>{avail > 10 ? '● In stock' : avail > 0 ? `● Only ${avail} left` : '● Out of stock'}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3"><Qty value={qty} onChange={setQty} max={Math.max(1, avail)} />
            <button className="btn btn-primary flex-1 min-w-[140px]" disabled={avail === 0} onClick={() => addToCart(p, v.id, qty)}>Add to cart</button>
            <button className="btn btn-gold flex-1 min-w-[120px]" disabled={avail === 0} onClick={() => { if (addToCart(p, v.id, qty, false)) nav(to('/checkout')) }}>Buy now</button></div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn btn-ghost btn-sm border border-line" aria-pressed={wished} onClick={() => toast(toggleWish(p.id) ? 'Added to wishlist' : 'Removed from wishlist', 'info')}><Heart size={15} className={wished ? 'fill-red-600 text-red-600' : ''} /> {wished ? 'In wishlist' : 'Wishlist'}</button>
            <button className="btn btn-ghost btn-sm border border-line" onClick={share}><Share2 size={15} /> Share</button>
            <button className="btn btn-sm bg-[#25D366] text-white" onClick={() => previewWhatsApp(WA_TEMPLATES.product(`${p.name} (${v.label})`))}><MessageCircle size={15} /> WhatsApp enquiry</button></div>
          <div className="card p-4 mt-6"><p className="text-sm font-semibold flex items-center gap-2"><Truck size={17} /> Check delivery</p>
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); check() }}><input className="input" inputMode="numeric" maxLength={6} placeholder="Enter 6-digit pincode" aria-label="Pincode" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /><button className="btn btn-outline" disabled={checking}>{checking ? 'Checking…' : 'Check'}</button></form>
            {pr && <p className={cn('text-sm mt-2', pr.ok ? 'text-emerald-700' : 'text-red-700')} role="status">{pr.message}{pr.ok && pr.days && ` Estimated by ${fmtDate(etaDate(pr.days[1]))}.`}{pr.ok && p.freeShipTN && pr.zone === 'Tamil Nadu' && ' Free shipping applies.'}</p>}
            <p className="text-[11px] text-muted mt-2">Mock delivery rules for demonstration. Try 600028 (TN), 400001 (other state), 900001 (unserviceable).</p></div>
        </div>
      </div>

      <section className="mt-14"><div className="flex gap-1 overflow-x-auto no-scrollbar border-b border-line" role="tablist">{Object.keys(info).map((k) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={cn('px-4 py-3 text-sm capitalize whitespace-nowrap border-b-2 -mb-px', tab === k ? 'border-primary text-primary font-bold' : 'border-transparent text-muted')}>{k === 'nutrition' ? 'Nutrition info' : k}</button>)}</div>
        <p role="tabpanel" className="py-5 text-sm text-muted max-w-3xl">{info[tab]}</p></section>

      <section className="mt-10 grid lg:grid-cols-2 gap-10">
        <div><h2 className="text-2xl mb-4">Customer reviews <DemoTag>Demo</DemoTag></h2>{reviews.length === 0 ? <p className="text-sm text-muted">No reviews yet. Purchased products can be reviewed from your account.</p> : <ul className="space-y-4">{reviews.map((r) => <li key={r.id} className="card p-4"><div className="flex justify-between"><b className="text-sm">{r.author}</b><Stars value={r.rating} /></div><p className="text-sm text-muted mt-1">{r.text}</p><p className="text-[11px] text-muted mt-2">{fmtDate(r.createdAt)}</p></li>)}</ul>}</div>
        <div><h2 className="text-2xl mb-4">Product FAQs</h2><FaqList items={p.faqs} /></div>
      </section>
      {related.length > 0 && <section className="mt-14"><h2 className="text-2xl mb-6">You may also like</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-5">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
      {recents.length > 0 && <section className="mt-14"><h2 className="text-2xl mb-6">Recently viewed</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-5">{recents.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
      <Modal open={zoom} onClose={() => setZoom(false)} title={p.name} wide><div className="p-4"><div className="aspect-square max-h-[75vh] mx-auto"><ProductImage product={p} view={view} /></div></div></Modal>
    </div>
  )
}
