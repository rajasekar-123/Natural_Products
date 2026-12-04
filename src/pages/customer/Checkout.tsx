import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check, CreditCard, AlertTriangle, PartyPopper } from 'lucide-react'
import { Crumbs, Field, Empty } from '@/components/common/ui'
import { CartLines, Summary, useCartTotals, CouponBox } from '@/components/cart/Cart'
import { mobileRe } from '@/components/forms/Forms'
import { useCartStore } from '@/stores/cartStore'
import { useAuthStore } from '@/stores/authStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useCustomer, useTo, useSeo, toast } from '@/hooks'
import { demoLogin } from '@/services/mock/authService'
import { METHODS, pay, type Scenario } from '@/services/mock/paymentService'
import { placeOrder } from '@/services/mock/orderService'
import { etaDate } from '@/services/mock/shippingService'
import { inr, fmtDate, uid, cn } from '@/utils'
import type { Address, Order } from '@/types'

const infoS = z.object({ name: z.string().min(2, 'Enter your full name'), email: z.string().email('Enter a valid email'), mobile: z.string().regex(mobileRe, 'Enter a valid 10-digit Indian mobile number') })
const addrS = z.object({ house: z.string().min(1, 'Required'), street: z.string().min(3, 'Required'), landmark: z.string().optional(), city: z.string().min(2, 'Required'), state: z.string().min(2, 'Required'), pincode: z.string().regex(/^\d{6}$/, 'Enter a 6-digit pincode'), type: z.enum(['Home', 'Work', 'Other']) })
type Info = z.infer<typeof infoS>; type Addr = z.infer<typeof addrS>
const STEPS = ['Customer', 'Address', 'Delivery', 'Payment', 'Review']

export default function Checkout() {
  const to = useTo(); const cust = useCustomer(); const guestStore = useAuthStore(); const upsertCustomer = useCustomerStore((s) => s.upsert); const st = useSettingsStore((s) => s.settings)
  const lines = useCartStore((s) => s.lines)
  const [step, setStep] = useState(0); const [info, setInfo] = useState<Info | null>(null); const [addr, setAddr] = useState<Addr | null>(null)
  const [express, setExpress] = useState(false); const [method, setMethod] = useState('upi'); const [scenario, setScenario] = useState<Scenario>('success'); const [saveAddr, setSaveAddr] = useState(true)
  const [busy, setBusy] = useState(false); const [err, setErr] = useState(''); const [done, setDone] = useState<Order | null>(null)
  const t = useCartTotals(addr?.state, express)
  useSeo('Checkout')
  const enabled = METHODS.filter((m) => st.payments[m.id as keyof typeof st.payments])

  if (done) return <Confirmation o={done} />
  if (!lines.length) return <div className="container-x py-16"><Empty title="Your cart is empty" text="Add items before checking out." action={<Link to={to('/shop')} className="btn btn-primary">Shop now</Link>} /></div>

  const place = async () => {
    if (!info || !addr) return
    setBusy(true); setErr('')
    try {
      const m = enabled.find((x) => x.id === method) ?? enabled[0]
      const p = await pay(m.id, scenario)
      if (!p.ok) { setErr(p.message); toast(p.message, 'err'); setStep(3); return }
      const address: Address = { id: uid('a'), ...addr, isDefault: false }
      const o = await placeOrder({ customerId: cust?.id ?? null, ...info, address, express, paymentMethod: m.label, paymentStatus: p.status })
      if (cust && saveAddr && !cust.addresses.some((a) => a.pincode === addr.pincode && a.street === addr.street)) upsertCustomer({ ...cust, addresses: [...cust.addresses, { ...address, isDefault: cust.addresses.length === 0 }] })
      if (!cust) guestStore.setGuest(info)
      setDone(o)
    } catch (e: any) { setErr(e.message); toast(e.message, 'err') } finally { setBusy(false) }
  }

  return (
    <div className="container-x pb-12">
      <Crumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} /><h1 className="text-3xl md:text-4xl mb-2">Checkout</h1>
      <p className="text-xs text-muted mb-6">Simulation only — no real payment, order or shipment is created.</p>
      <ol className="flex gap-1 mb-8 overflow-x-auto no-scrollbar" aria-label="Checkout steps">{STEPS.map((s, i) => <li key={s} className={cn('flex-1 min-w-[84px] text-center text-xs py-2 border-b-4', i < step ? 'border-primary text-primary' : i === step ? 'border-accent font-bold' : 'border-line text-muted')} aria-current={i === step ? 'step' : undefined}>{i + 1}. {s}</li>)}</ol>
      <div className="grid lg:grid-cols-[1fr_380px] gap-10">
        <div>
          {step === 0 && <InfoStep defaults={info ?? (cust ? { name: cust.name, email: cust.email, mobile: cust.mobile } : guestStore.guest ?? undefined)} cust={!!cust} onNext={(d) => { setInfo(d); setStep(1) }} />}
          {step === 1 && <AddressStep defaults={addr ?? undefined} saved={cust?.addresses ?? []} save={saveAddr} setSave={setSaveAddr} loggedIn={!!cust} onBack={() => setStep(0)} onNext={(d) => { setAddr(d); setStep(2) }} />}
          {step === 2 && (
            <div className="card p-5 space-y-3"><h2 className="text-xl">Delivery</h2>
              {[[false, 'Standard delivery', st.shipping.standardDays, 0], [true, 'Express delivery (simulated)', st.shipping.expressDays, st.shipping.expressSurcharge]].map(([ex, label, days, extra]) => (
                <label key={String(ex)} className={cn('flex items-center gap-3 p-4 border rounded-theme cursor-pointer', express === ex ? 'border-primary bg-primary/5' : 'border-line')}>
                  <input type="radio" name="delivery" checked={express === ex} onChange={() => setExpress(ex as boolean)} />
                  <span className="flex-1"><b className="block text-sm">{label as string}</b><span className="text-xs text-muted">Estimated delivery by {fmtDate(etaDate((days as number[])[1]))}</span></span>
                  <span className="text-sm font-semibold">{(extra as number) ? `+${inr(extra as number)}` : 'Base rate'}</span></label>))}
              <p className="text-xs text-muted">Shipping on your order: <b>{t.shipping ? inr(t.shipping) : 'Free'}</b>. {t.freeShipNote}</p>
              <div className="flex justify-between pt-2"><button className="btn btn-ghost" onClick={() => setStep(1)}>Back</button><button className="btn btn-primary" onClick={() => setStep(3)}>Continue to payment</button></div></div>)}
          {step === 3 && (
            <div className="card p-5 space-y-3"><h2 className="text-xl flex items-center gap-2"><CreditCard size={20} /> Payment</h2>
              <p className="text-xs bg-accent/20 border border-accent/40 rounded p-2">Demo only: no real payment details are collected or charged.</p>
              {err && <p className="flex gap-2 text-sm text-red-700 bg-red-50 p-3 rounded" role="alert"><AlertTriangle size={18} />{err}</p>}
              {enabled.map((m) => <label key={m.id} className={cn('flex items-center gap-3 p-4 border rounded-theme cursor-pointer', method === m.id ? 'border-primary bg-primary/5' : 'border-line')}><input type="radio" name="pay" checked={method === m.id} onChange={() => setMethod(m.id)} /><span><b className="block text-sm">{m.label}</b><span className="text-xs text-muted">{m.hint}</span></span></label>)}
              {method !== 'cod' && <fieldset className="text-sm"><legend className="label">Demo payment outcome</legend><label className="mr-5"><input type="radio" checked={scenario === 'success'} onChange={() => setScenario('success')} /> Payment success</label><label><input type="radio" checked={scenario === 'failure'} onChange={() => setScenario('failure')} /> Payment failure</label></fieldset>}
              <div className="flex justify-between pt-2"><button className="btn btn-ghost" onClick={() => setStep(2)}>Back</button><button className="btn btn-primary" onClick={() => { setErr(''); setStep(4) }}>Review order</button></div></div>)}
          {step === 4 && info && addr && (
            <div className="card p-5 space-y-5"><h2 className="text-xl">Review your order</h2>
              <CartLines t={t} />
              <div className="grid sm:grid-cols-2 gap-4 text-sm"><div><b>Contact</b><p className="text-muted">{info.name}<br />{info.email}<br />{info.mobile}</p></div><div><b>Ship to</b><p className="text-muted">{addr.house}, {addr.street}{addr.landmark && `, ${addr.landmark}`}<br />{addr.city}, {addr.state} {addr.pincode}</p></div>
                <div><b>Delivery</b><p className="text-muted">{express ? 'Express' : 'Standard'}</p></div><div><b>Payment</b><p className="text-muted">{enabled.find((m) => m.id === method)?.label}{method !== 'cod' && ` · demo ${scenario}`}</p></div></div>
              {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
              <div className="flex justify-between"><button className="btn btn-ghost" onClick={() => setStep(3)}>Back</button><button className="btn btn-primary" disabled={busy} onClick={place}>{busy ? 'Processing payment…' : `Place order · ${inr(t.total)}`}</button></div></div>)}
        </div>
        <aside className="card p-5 h-fit space-y-4 lg:sticky lg:top-32"><h2 className="text-lg">Summary</h2><ul className="text-sm space-y-1">{t.lines.map((l) => <li key={l.variantId} className="flex justify-between gap-2"><span>{l.product.name} ({l.label}) × {l.qty}</span><span>{inr(l.price * l.qty)}</span></li>)}</ul><CouponBox t={t} /><Summary t={t} /></aside>
      </div>
    </div>
  )
}

function InfoStep({ defaults, onNext, cust }: { defaults?: Partial<Info>; onNext: (d: Info) => void; cust: boolean }) {
  const to = useTo(); const { register, handleSubmit, formState: { errors } } = useForm<Info>({ resolver: zodResolver(infoS), defaultValues: defaults })
  return (
    <form className="card p-5 space-y-4" onSubmit={handleSubmit(onNext)} noValidate><h2 className="text-xl">Customer information</h2>
      {!cust && <p className="text-sm text-muted">Checking out as guest. <Link className="text-primary font-semibold" to={to('/login?next=/checkout')}>Sign in</Link> · <button type="button" className="text-primary font-semibold" onClick={() => { demoLogin(); toast('Signed in as Demo Customer') }}>Use demo customer</button></p>}
      <Field label="Full name" error={errors.name?.message} {...register('name')} /><Field label="Email address" type="email" error={errors.email?.message} {...register('email')} /><Field label="Mobile number" inputMode="numeric" maxLength={10} error={errors.mobile?.message} {...register('mobile')} />
      <div className="text-right"><button className="btn btn-primary">Continue to address</button></div></form>
  )
}
function AddressStep({ defaults, saved, onNext, onBack, save, setSave, loggedIn }: { defaults?: Addr; saved: Address[]; onNext: (d: Addr) => void; onBack: () => void; save: boolean; setSave: (b: boolean) => void; loggedIn: boolean }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Addr>({ resolver: zodResolver(addrS), defaultValues: defaults ?? { state: 'Tamil Nadu', type: 'Home' } })
  return (
    <form className="card p-5 space-y-4" onSubmit={handleSubmit(onNext)} noValidate><h2 className="text-xl">Shipping address</h2>
      {saved.length > 0 && <div className="flex flex-wrap gap-2">{saved.map((a) => <button type="button" key={a.id} className="btn btn-outline btn-sm" onClick={() => reset({ house: a.house, street: a.street, landmark: a.landmark, city: a.city, state: a.state, pincode: a.pincode, type: a.type as Addr['type'] })}>Use {a.type}: {a.street}, {a.city}</button>)}</div>}
      <div className="grid sm:grid-cols-2 gap-4"><Field label="House / flat number" error={errors.house?.message} {...register('house')} /><Field label="Street" error={errors.street?.message} {...register('street')} /><Field label="Landmark (optional)" {...register('landmark')} /><Field label="City" error={errors.city?.message} {...register('city')} /><Field label="State" error={errors.state?.message} {...register('state')} /><Field label="Pincode" inputMode="numeric" maxLength={6} error={errors.pincode?.message} {...register('pincode')} /></div>
      <Field label="Address type" as="select" {...register('type')}><option>Home</option><option>Work</option><option>Other</option></Field>
      {loggedIn && <label className="flex gap-2 text-sm"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} /> Save this address to my account</label>}
      <div className="flex justify-between"><button type="button" className="btn btn-ghost" onClick={onBack}>Back</button><button className="btn btn-primary">Continue to delivery</button></div></form>
  )
}

function Confirmation({ o }: { o: Order }) {
  const to = useTo()
  return (
    <div className="container-x py-12 max-w-2xl text-center">
      <div className="mx-auto h-16 w-16 rounded-full bg-primary text-onprimary flex items-center justify-center"><PartyPopper size={30} /></div>
      <h1 className="text-3xl md:text-4xl mt-5">Thank you! Order placed.</h1><p className="text-muted mt-2">Your demo order <b className="text-ink">{o.id}</b> has been created. No real order or payment was processed.</p>
      <div className="card p-5 mt-8 text-left text-sm space-y-3"><ul className="divide-y divide-line">{o.items.map((i) => <li key={i.variantId} className="py-2 flex justify-between"><span>{i.name} ({i.label}) × {i.qty}</span><span>{inr(i.price * i.qty)}</span></li>)}</ul>
        <div className="flex justify-between"><span>Subtotal</span><span>{inr(o.subtotal)}</span></div>{o.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount ({o.coupon})</span><span>−{inr(o.discount)}</span></div>}<div className="flex justify-between"><span>Shipping</span><span>{o.shipping ? inr(o.shipping) : 'Free'}</span></div>
        <div className="flex justify-between font-bold text-base border-t border-line pt-2"><span>Total</span><span className="text-primary">{inr(o.total)}</span></div>
        <p className="text-muted">Payment: {o.payment.method} ({o.payment.status}) · Estimated delivery {fmtDate(o.estimatedDelivery)}</p></div>
      <div className="mt-8 flex flex-wrap justify-center gap-3"><Link className="btn btn-primary" to={to(`/track?id=${o.id}`)}><Check size={16} /> Track order</Link><Link className="btn btn-outline" to={to('/shop')}>Continue shopping</Link></div>
    </div>
  )
}
