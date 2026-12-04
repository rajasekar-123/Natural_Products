import { useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Star } from 'lucide-react'
import { Crumbs, Empty, Field, Modal, Confirm, Stars } from '@/components/common/ui'
import { ProductCard } from '@/components/products/ProductCard'
import { mobileRe } from '@/components/forms/Forms'
import { OrderDetail } from './Misc'
import { useAuthStore } from '@/stores/authStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useOrderStore } from '@/stores/orderStore'
import { useProductStore } from '@/stores/productStore'
import { useCartStore } from '@/stores/cartStore'
import { useContentStore } from '@/stores/contentStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useCustomer, useTo, useSeo, toast } from '@/hooks'
import { cancelOrder, canCancel, requestReturn, downloadInvoice } from '@/services/mock/orderService'
import { addToCart } from '@/services/mock/cartService'
import { inr, fmtDate, uid, cn } from '@/utils'
import type { Address, Customer, Order } from '@/types'
import NotFound from './NotFound'

export default function Account() {
  const c = useCustomer(); const to = useTo(); const nav = useNavigate(); const logout = useAuthStore((s) => s.logout); useSeo('My account')
  if (!c) return <Navigate to={to('/login?next=/account')} replace />
  const links = [['', 'Profile'], ['orders', 'Orders'], ['addresses', 'Addresses'], ['wishlist', 'Wishlist'], ['recent', 'Recently viewed'], ['settings', 'Settings']]
  return (
    <div className="container-x pb-12"><Crumbs items={[{ label: 'My account' }]} />
      <h1 className="text-3xl md:text-4xl mb-6">Hello, {c.name.split(' ')[0]}</h1>
      <div className="grid lg:grid-cols-[220px_1fr] gap-8">
        <nav aria-label="Account" className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">{links.map(([p, l]) => <NavLink key={p} end={p === ''} to={to(`/account${p ? '/' + p : ''}`)} className={({ isActive }) => cn('px-4 py-2.5 rounded-theme text-sm whitespace-nowrap', isActive ? 'bg-primary text-onprimary font-bold' : 'hover:bg-line/50')}>{l}</NavLink>)}
          <button className="px-4 py-2.5 rounded-theme text-sm text-left text-red-700 hover:bg-red-50" onClick={() => { logout(); toast('Signed out', 'info'); nav(to('/')) }}>Logout</button></nav>
        <div className="min-w-0"><Routes><Route index element={<Profile c={c} />} /><Route path="orders" element={<Orders c={c} />} /><Route path="orders/:id" element={<OrderPage c={c} />} /><Route path="addresses" element={<Addresses c={c} />} /><Route path="wishlist" element={<AccWish />} /><Route path="recent" element={<Recent />} /><Route path="settings" element={<Settings c={c} />} /><Route path="*" element={<NotFound />} /></Routes></div>
      </div></div>
  )
}

function Profile({ c }: { c: Customer }) {
  const upsert = useCustomerStore((s) => s.upsert); const orders = useOrderStore((s) => s.orders).filter((o) => o.customerId === c.id)
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({ resolver: zodResolver(z.object({ name: z.string().min(2, 'Enter your name'), email: z.string().email('Enter a valid email'), mobile: z.string().regex(mobileRe, 'Enter a valid 10-digit mobile') })), defaultValues: { name: c.name, email: c.email, mobile: c.mobile } })
  return <div className="space-y-6"><div className="grid sm:grid-cols-3 gap-4">{[['Orders', orders.length], ['Total spent', inr(orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0))], ['Member since', fmtDate(c.joinedAt)]].map(([l, v]) => <div key={l as string} className="card p-4"><p className="text-xs text-muted">{l}</p><p className="text-xl font-bold mt-1">{v}</p></div>)}</div>
    <form className="card p-5 space-y-4 max-w-lg" noValidate onSubmit={handleSubmit((d) => { upsert({ ...c, ...d }); toast('Profile updated') })}><h2 className="text-xl">Personal profile</h2><Field label="Full name" error={errors.name?.message} {...register('name')} /><Field label="Email" type="email" error={errors.email?.message} {...register('email')} /><Field label="Mobile" error={errors.mobile?.message} {...register('mobile')} /><button className="btn btn-primary" disabled={!isDirty}>Save changes</button></form></div>
}

function Orders({ c }: { c: Customer }) {
  const to = useTo(); const orders = useOrderStore((s) => s.orders).filter((o) => o.customerId === c.id)
  if (!orders.length) return <Empty title="No orders yet" text="Your orders will appear here." action={<Link className="btn btn-primary" to={to('/shop')}>Start shopping</Link>} />
  return <ul className="space-y-3">{orders.map((o) => <li key={o.id} className="card p-4 flex flex-wrap items-center justify-between gap-3"><div><p className="font-mono font-bold">{o.id}</p><p className="text-xs text-muted">{fmtDate(o.createdAt)} · {o.items.length} item(s)</p></div><span className={cn('badge', o.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' : o.status === 'Cancelled' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800')}>{o.status}</span><b>{inr(o.total)}</b><Link className="btn btn-outline btn-sm" to={to(`/account/orders/${o.id}`)}>View details</Link></li>)}</ul>
}

function OrderPage({ c }: { c: Customer }) {
  const { id } = useParams(); const o = useOrderStore((s) => s.orders).find((x) => x.id === id && x.customerId === c.id); const to = useTo(); const nav = useNavigate()
  const [cancel, setCancel] = useState(false); const [ret, setRet] = useState(false); const [reason, setReason] = useState(''); const [rev, setRev] = useState<Order['items'][number] | null>(null); const products = useProductStore((s) => s.products)
  if (!o) return <Empty title="Order not found" action={<Link className="btn btn-primary" to={to('/account/orders')}>Back to orders</Link>} />
  const reorder = () => { let ok = 0; o.items.forEach((i) => { const p = products.find((x) => x.id === i.productId); if (p && addToCart(p, i.variantId, i.qty, false)) ok++ }); if (ok) { toast('Items added to cart'); useCartStore.getState().setDrawer(true) } }
  return (
    <div className="space-y-5"><Link className="text-sm text-primary" to={to('/account/orders')}>← All orders</Link><OrderDetail o={o} />
      <div className="flex flex-wrap gap-2">
        {canCancel(o) && <button className="btn btn-outline" onClick={() => setCancel(true)}>Cancel order</button>}
        {o.status === 'Delivered' && !o.returnRequest && <button className="btn btn-outline" onClick={() => setRet(true)}>Request return</button>}
        <button className="btn btn-primary" onClick={reorder}>Reorder</button><button className="btn btn-ghost border border-line" onClick={() => downloadInvoice(o)}>Download invoice (demo)</button><button className="btn btn-ghost border border-line" onClick={() => nav(to(`/track?id=${o.id}`))}>Track page</button></div>
      {o.returnRequest && <p className="card p-4 text-sm">Return {o.returnRequest.status.toLowerCase()} on {fmtDate(o.returnRequest.at)} — “{o.returnRequest.reason}” (simulated).</p>}
      {o.status === 'Delivered' && <div className="card p-5"><h3 className="text-lg mb-3">Review your purchase</h3><ul className="space-y-2">{o.items.map((i) => { const done = o.reviewed?.includes(i.productId); return <li key={i.variantId} className="flex justify-between items-center text-sm"><span>{i.name}</span>{done ? <span className="text-emerald-700">Reviewed ✓</span> : <button className="btn btn-outline btn-sm" onClick={() => setRev(i)}>Write review</button>}</li> })}</ul></div>}
      <Confirm open={cancel} onClose={() => setCancel(false)} onConfirm={() => { cancelOrder(o.id); toast('Order cancelled (demo)', 'info') }} title="Cancel this order?" message="Stock will be released and any prepaid amount marked for a simulated refund." confirmLabel="Cancel order" danger />
      <Modal open={ret} onClose={() => setRet(false)} title="Request a return"><form className="p-5 space-y-3" onSubmit={(e) => { e.preventDefault(); if (reason.trim().length < 5) return toast('Please add a short reason', 'err'); requestReturn(o.id, reason); setRet(false); toast('Return requested (simulated)') }}><Field label="Reason" as="textarea" rows={3} value={reason} onChange={(e: any) => setReason(e.target.value)} /><button className="btn btn-primary">Submit request</button></form></Modal>
      {rev && <ReviewModal item={rev} order={o} onClose={() => setRev(null)} c={c} />}</div>
  )
}
function ReviewModal({ item, order, onClose, c }: { item: Order['items'][number]; order: Order; onClose: () => void; c: Customer }) {
  const [r, setR] = useState(5); const [t, setT] = useState(''); const add = useContentStore((s) => s.addReview); const patch = useOrderStore((s) => s.patch)
  return <Modal open onClose={onClose} title={`Review ${item.name}`}><form className="p-5 space-y-3" onSubmit={(e) => { e.preventDefault(); if (t.trim().length < 5) return toast('Please write a short review', 'err'); add({ id: uid('r'), productId: item.productId, author: c.name.split(' ')[0], rating: r, text: t, createdAt: new Date().toISOString() }); patch(order.id, (o) => ({ ...o, reviewed: [...(o.reviewed ?? []), item.productId] })); toast('Review submitted'); onClose() }}>
    <div className="flex gap-1" role="radiogroup" aria-label="Rating">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} role="radio" aria-checked={r === n} aria-label={`${n} stars`} onClick={() => setR(n)}><Star size={26} className={n <= r ? 'fill-accent text-accent' : 'text-line'} /></button>)}</div>
    <Field label="Your review" as="textarea" rows={4} value={t} onChange={(e: any) => setT(e.target.value)} /><button className="btn btn-primary">Submit review</button></form></Modal>
}

const addrS = z.object({ type: z.string(), house: z.string().min(1, 'Required'), street: z.string().min(3, 'Required'), landmark: z.string().optional(), city: z.string().min(2, 'Required'), state: z.string().min(2, 'Required'), pincode: z.string().regex(/^\d{6}$/, 'Enter 6 digits') })
function Addresses({ c }: { c: Customer }) {
  const upsert = useCustomerStore((s) => s.upsert); const [edit, setEdit] = useState<Address | 'new' | null>(null); const [del, setDel] = useState<Address | null>(null)
  const save = (list: Address[]) => upsert({ ...c, addresses: list })
  return <div><div className="flex justify-between items-center mb-4"><h2 className="text-xl">Saved addresses</h2><button className="btn btn-primary btn-sm" onClick={() => setEdit('new')}>Add address</button></div>
    {c.addresses.length === 0 ? <Empty title="No saved addresses" text="Add one to speed up checkout." /> : <ul className="grid md:grid-cols-2 gap-4">{c.addresses.map((a) => <li key={a.id} className="card p-4 text-sm"><div className="flex justify-between"><b>{a.type}</b>{a.isDefault && <span className="badge bg-primary text-onprimary">Default</span>}</div><p className="text-muted mt-1">{a.house}, {a.street}{a.landmark && `, ${a.landmark}`}<br />{a.city}, {a.state} {a.pincode}</p><div className="flex gap-2 mt-3"><button className="btn btn-outline btn-sm" onClick={() => setEdit(a)}>Edit</button>{!a.isDefault && <button className="btn btn-ghost btn-sm border border-line" onClick={() => { save(c.addresses.map((x) => ({ ...x, isDefault: x.id === a.id }))); toast('Default address updated') }}>Set default</button>}<button className="btn btn-ghost btn-sm text-red-700" onClick={() => setDel(a)}>Remove</button></div></li>)}</ul>}
    {edit && <AddrForm key={typeof edit === 'string' ? 'new' : edit.id} initial={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} onSave={(d) => { if (edit === 'new') save([...c.addresses, { ...d, id: uid('a'), isDefault: c.addresses.length === 0 }]); else save(c.addresses.map((x) => (x.id === edit.id ? { ...x, ...d } : x))); setEdit(null); toast('Address saved') }} />}
    <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={() => { save(c.addresses.filter((x) => x.id !== del!.id)); toast('Address removed', 'info') }} title="Remove address?" message="This address will be deleted from your account." confirmLabel="Remove" danger /></div>
}
function AddrForm({ initial, onSave, onClose }: { initial?: Address; onSave: (d: z.infer<typeof addrS>) => void; onClose: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof addrS>>({ resolver: zodResolver(addrS), defaultValues: initial ?? { type: 'Home', state: 'Tamil Nadu' } })
  return <Modal open onClose={onClose} title={initial ? 'Edit address' : 'Add address'}><form className="p-5 grid sm:grid-cols-2 gap-3" noValidate onSubmit={handleSubmit(onSave)}><Field label="Type" as="select" {...register('type')}><option>Home</option><option>Work</option><option>Other</option></Field><Field label="House no." error={errors.house?.message} {...register('house')} /><Field label="Street" error={errors.street?.message} {...register('street')} /><Field label="Landmark" {...register('landmark')} /><Field label="City" error={errors.city?.message} {...register('city')} /><Field label="State" error={errors.state?.message} {...register('state')} /><Field label="Pincode" error={errors.pincode?.message} {...register('pincode')} /><div className="sm:col-span-2 text-right"><button className="btn btn-primary">Save address</button></div></form></Modal>
}

function AccWish() { const ids = useWishlistStore((s) => s.ids); const ps = useProductStore((s) => s.products); const to = useTo(); const items = ids.map((i) => ps.find((p) => p.id === i)).filter(Boolean) as typeof ps
  return items.length ? <div className="grid grid-cols-2 md:grid-cols-3 gap-5">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <Empty title="Wishlist is empty" action={<Link className="btn btn-primary" to={to('/shop')}>Browse</Link>} /> }
function Recent() { const r = useCartStore((s) => s.recent); const ps = useProductStore((s) => s.products); const items = r.map((i) => ps.find((p) => p.id === i)).filter(Boolean) as typeof ps
  return items.length ? <div className="grid grid-cols-2 md:grid-cols-3 gap-5">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <Empty title="Nothing viewed yet" text="Products you open will show here." /> }
function Settings({ c }: { c: Customer }) {
  const upsert = useCustomerStore((s) => s.upsert); const n = c.notifications
  const items: [keyof typeof n, string][] = [['orderUpdates', 'Order updates'], ['offers', 'Offers and promotions'], ['newsletter', 'Newsletter']]
  return <div className="card p-5 max-w-lg"><h2 className="text-xl mb-4">Notification preferences</h2>{items.map(([k, l]) => <label key={k} className="flex justify-between py-3 border-b border-line last:border-0 text-sm">{l}<input type="checkbox" checked={n[k]} onChange={(e) => { upsert({ ...c, notifications: { ...n, [k]: e.target.checked } }); toast('Preference saved', 'info') }} /></label>)}<p className="text-xs text-muted mt-4">Demo preferences — no real notifications are sent.</p></div>
}
void Stars
