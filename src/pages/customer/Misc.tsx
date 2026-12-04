import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Heart, Phone, Mail, MapPin, Package, Check, Truck, Home, XCircle, ClipboardCheck, Box } from 'lucide-react'
import { Crumbs, Empty, DemoTag, Confirm } from '@/components/common/ui'
import { ProductCard } from '@/components/products/ProductCard'
import { FaqList } from '@/components/common/HomeSections'
import { ContactForm } from '@/components/forms/Forms'
import { previewWhatsApp } from '@/components/common/WhatsApp'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useProductStore, availableOf } from '@/stores/productStore'
import { useContentStore } from '@/stores/contentStore'
import { useOrderStore } from '@/stores/orderStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { addToCart, firstAvailableVariant } from '@/services/mock/cartService'
import { downloadInvoice } from '@/services/mock/orderService'
import { useTo, useSeo, toast } from '@/hooks'
import { fmtDate, fmtDateTime, WA_TEMPLATES, cn, inr } from '@/utils'
import { ORDER_STATUSES, type Order } from '@/types'
import NotFound from './NotFound'

export function Wishlist() {
  const { ids, clear } = useWishlistStore(); const ps = useProductStore((s) => s.products); const to = useTo(); const [c, setC] = useState(false)
  const items = ids.map((id) => ps.find((p) => p.id === id)).filter(Boolean) as typeof ps; useSeo('Wishlist')
  const moveAll = () => { let n = 0; items.forEach((p) => { const v = firstAvailableVariant(p); if (availableOf(v) > 0 && addToCart(p, v.id, 1, false)) { useWishlistStore.getState().remove(p.id); n++ } }); if (n) toast(`${n} item(s) moved to cart`) }
  return (
    <div className="container-x pb-12"><Crumbs items={[{ label: 'Wishlist' }]} />
      <div className="flex items-center justify-between mb-6"><h1 className="text-3xl md:text-4xl">My wishlist ({items.length})</h1>{items.length > 0 && <div className="flex gap-2"><button className="btn btn-primary btn-sm" onClick={moveAll}>Move all to cart</button><button className="btn btn-outline btn-sm" onClick={() => setC(true)}>Clear wishlist</button></div>}</div>
      {items.length === 0 ? <Empty icon={<Heart size={28} />} title="Your wishlist is empty" text="Tap the heart on any product to save it for later." action={<Link className="btn btn-primary" to={to('/shop')}>Browse products</Link>} /> : <div className="grid grid-cols-2 md:grid-cols-4 gap-6">{items.map((p) => <div key={p.id}><ProductCard p={p} /><button className="btn btn-outline btn-sm w-full mt-2" onClick={() => { const v = firstAvailableVariant(p); if (addToCart(p, v.id, 1)) useWishlistStore.getState().remove(p.id) }}>Move to cart</button></div>)}</div>}
      <Confirm open={c} onClose={() => setC(false)} onConfirm={() => { clear(); toast('Wishlist cleared', 'info') }} title="Clear wishlist?" message="This removes all saved products." confirmLabel="Clear" danger /></div>
  )
}

const STEP_ICONS = [ClipboardCheck, Check, Box, Package, Truck, Home]
export function OrderTimeline({ o }: { o: Order }) {
  const cancelled = o.status === 'Cancelled'; const cur = ORDER_STATUSES.indexOf(o.status as any)
  return (
    <div>
      {cancelled && <p className="flex items-center gap-2 text-red-700 font-semibold mb-3"><XCircle size={18} /> This order was cancelled.</p>}
      <ol className="grid grid-cols-2 md:grid-cols-6 gap-3">{ORDER_STATUSES.map((s, i) => { const I = STEP_ICONS[i]; const h = o.statusHistory.find((x) => x.status === s); const on = !cancelled && i <= cur
        return <li key={s} className="text-center"><div className={cn('mx-auto h-12 w-12 rounded-full flex items-center justify-center border-2', on ? 'bg-primary text-onprimary border-primary' : 'border-line text-muted')}><I size={20} /></div><p className={cn('text-xs mt-2 font-semibold', on ? 'text-ink' : 'text-muted')}>{s}</p><p className="text-[10px] text-muted">{h ? fmtDateTime(h.at) : '—'}</p></li> })}</ol>
      <div className="hidden md:block h-1.5 bg-line rounded mt-4 overflow-hidden"><div className="h-full bg-primary transition-all" style={{ width: cancelled ? 0 : `${((cur + 1) / ORDER_STATUSES.length) * 100}%` }} /></div>
    </div>
  )
}
export function OrderDetail({ o }: { o: Order }) {
  const wa = useSettingsStore((s) => s.settings.store)
  return (
    <div className="space-y-6"><div className="card p-5"><div className="flex flex-wrap justify-between gap-2 mb-5"><div><p className="text-xs text-muted">Order ID</p><h2 className="text-2xl font-mono">{o.id}</h2></div><div className="text-sm text-right"><p>Placed {fmtDate(o.createdAt)}</p><p>Tracking no: <b>{o.tracking}</b></p><p>Estimated delivery: <b>{fmtDate(o.estimatedDelivery)}</b></p></div></div><OrderTimeline o={o} /></div>
      <div className="grid md:grid-cols-2 gap-6"><div className="card p-5"><h3 className="text-lg mb-3">Items</h3><ul className="divide-y divide-line text-sm">{o.items.map((i) => <li key={i.variantId} className="py-2 flex justify-between"><span>{i.name} ({i.label}) × {i.qty}</span><span>{inr(i.price * i.qty)}</span></li>)}</ul><p className="flex justify-between font-bold mt-3"><span>Total</span><span>{inr(o.total)}</span></p><p className="text-xs text-muted mt-1">{o.payment.method} · {o.payment.status}</p></div>
        <div className="card p-5 text-sm"><h3 className="text-lg mb-3">Delivery address</h3><p className="text-muted">{o.customerName}<br />{o.address.house}, {o.address.street}{o.address.landmark && `, ${o.address.landmark}`}<br />{o.address.city}, {o.address.state} {o.address.pincode}</p>
          <div className="flex flex-wrap gap-2 mt-4"><button className="btn btn-outline btn-sm" onClick={() => downloadInvoice(o)}>Download demo invoice</button><button className="btn btn-sm bg-[#25D366] text-white" onClick={() => previewWhatsApp(`${WA_TEMPLATES.order} Order ID: ${o.id}`)}>Contact support</button></div><p className="text-xs text-muted mt-3">Support: {wa.phone}</p></div></div></div>
  )
}

export function Track() {
  const [sp, setSp] = useSearchParams(); const orders = useOrderStore((s) => s.orders); const [q, setQ] = useState(sp.get('id') ?? ''); const id = sp.get('id')
  const o = id ? orders.find((x) => x.id.toLowerCase() === id.trim().toLowerCase()) : undefined; useSeo('Track your order')
  return (
    <div className="container-x pb-12 max-w-4xl"><Crumbs items={[{ label: 'Track order' }]} /><h1 className="text-3xl md:text-4xl mb-2">Track your order</h1><p className="text-sm text-muted mb-5">Enter a demo order ID (e.g. <button className="underline" onClick={() => { setQ('NN-240100'); setSp({ id: 'NN-240100' }) }}>NN-240100</button>) or use the ID from your confirmation.</p>
      <form className="flex gap-2 mb-8" onSubmit={(e) => { e.preventDefault(); setSp(q.trim() ? { id: q.trim() } : {}) }}><input className="input" aria-label="Order ID" placeholder="Order ID, e.g. NN-240101" value={q} onChange={(e) => setQ(e.target.value)} /><button className="btn btn-primary">Track</button></form>
      {id && !o && <Empty title="Order not found" text={`We couldn't find “${id}”. Check the ID and try again.`} />}{o && <OrderDetail o={o} />}</div>
  )
}

export function About() {
  const to = useTo(); const story = useContentStore((s) => s.content.home.story); useSeo('About Us', story)
  return (
    <div className="container-x pb-12 max-w-4xl"><Crumbs items={[{ label: 'About us' }]} /><h1 className="text-4xl md:text-5xl">About Nayam Naturals</h1><p className="text-xs mt-2"><DemoTag>Draft copy — pending client approval</DemoTag></p>
      <p className="mt-6 text-lg text-muted leading-relaxed">{story}</p>
      <div className="grid md:grid-cols-3 gap-5 my-10">{[['Natural', 'Simple, recognisable ingredients.'], ['Pure', 'Cleaned and packed with care.'], ['Herbal', 'Traditional herbal powders from South Indian kitchens.']].map(([t, d]) => <div key={t} className="card p-6"><h2 className="text-2xl">{t}</h2><p className="text-sm text-muted mt-2">{d}</p></div>)}</div>
      <p className="text-sm text-muted">No certifications, registrations or health claims are stated here; these will be added only once supplied and verified by the client.</p><Link to={to('/shop')} className="btn btn-primary mt-6">Shop our range</Link></div>
  )
}
export function Contact() {
  const st = useSettingsStore((s) => s.settings.store); useSeo('Contact Us')
  return (
    <div className="container-x pb-12"><Crumbs items={[{ label: 'Contact' }]} /><h1 className="text-4xl">Contact us</h1>
      <div className="grid md:grid-cols-2 gap-10 mt-8"><div className="space-y-4 text-sm"><p className="flex gap-3"><Phone size={18} className="text-primary" /> {st.phone}</p><p className="flex gap-3"><Mail size={18} className="text-primary" /> {st.email}</p><p className="flex gap-3"><MapPin size={18} className="text-primary" /> {st.address}</p><button className="btn bg-[#25D366] text-white" onClick={() => previewWhatsApp(WA_TEMPLATES.general)}>Chat on WhatsApp</button></div><div className="card p-6"><ContactForm /></div></div></div>
  )
}
export function Faq() { const faqs = useContentStore((s) => s.content.faqs); useSeo('FAQ'); return <div className="container-x pb-12 max-w-3xl"><Crumbs items={[{ label: 'FAQ' }]} /><h1 className="text-4xl mb-6">Frequently asked questions</h1><FaqList items={faqs} /></div> }
export function Bulk() {
  useSeo('Bulk Orders'); return <div className="container-x pb-12 max-w-3xl"><Crumbs items={[{ label: 'Bulk orders' }]} /><h1 className="text-4xl">Bulk & gifting orders</h1><p className="text-muted mt-3">Planning an event, gifting or reselling? Tell us what you need and we'll respond with pricing (demo form).</p><div className="card p-6 mt-6"><ContactForm kind="Bulk" placeholder="Products, quantities, delivery city and date…" /></div><button className="btn bg-[#25D366] text-white mt-4" onClick={() => previewWhatsApp(WA_TEMPLATES.bulk)}>Or enquire on WhatsApp</button></div>
}
export function Policy() {
  const { type } = useParams(); const pol = useContentStore((s) => s.content.policies)[type ?? '']; useSeo(pol?.title ?? 'Policy')
  if (!pol) return <NotFound />
  return <div className="container-x pb-12 max-w-3xl"><Crumbs items={[{ label: pol.title }]} /><h1 className="text-4xl">{pol.title}</h1><p className="mt-2"><DemoTag>Draft — pending client approval</DemoTag></p><div className="mt-6 space-y-4 text-muted whitespace-pre-line leading-relaxed">{pol.body}</div></div>
}
export function BlogList() {
  const blogs = useContentStore((s) => s.blogs); const to = useTo(); useSeo('Blog — Recipes & Nutrition')
  return <div className="container-x pb-12"><Crumbs items={[{ label: 'Blog' }]} /><h1 className="text-4xl mb-8">Recipes & nutrition</h1><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">{blogs.map((b) => <Link key={b.id} to={to(`/blog/${b.slug}`)} className="group block"><div className="aspect-[16/10] rounded-theme flex items-end p-4" style={{ background: b.color }}><span className="badge bg-accent text-ink">{b.category}</span></div><p className="text-xs text-muted mt-3">{fmtDate(b.date)} · {b.author}</p><h2 className="text-xl mt-1 group-hover:text-primary">{b.title}</h2><p className="text-sm text-muted mt-1">{b.excerpt}</p></Link>)}</div></div>
}
export function BlogPost() {
  const { slug } = useParams(); const b = useContentStore((s) => s.blogs).find((x) => x.slug === slug); useSeo(b?.title ?? 'Blog', b?.excerpt)
  if (!b) return <NotFound />
  return <article className="container-x pb-12 max-w-3xl"><Crumbs items={[{ label: 'Blog', to: '/blog' }, { label: b.title }]} /><span className="badge bg-primary text-onprimary">{b.category}</span><h1 className="text-4xl mt-3">{b.title}</h1><p className="text-xs text-muted mt-2">{fmtDate(b.date)} · {b.author} · <DemoTag>Demo article</DemoTag></p><div className="aspect-[16/7] rounded-theme my-6" style={{ background: b.color }} /><div className="space-y-4 text-muted leading-relaxed">{b.body.map((p, i) => <p key={i}>{p}</p>)}</div></article>
}
