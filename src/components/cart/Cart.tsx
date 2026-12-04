import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Trash2, Tag, X, ShoppingBag, MessageCircle } from 'lucide-react'
import { Modal, Qty, Empty } from '@/components/common/ui'
import { ProductImage } from '@/components/common/ProductImage'
import { previewWhatsApp } from '@/components/common/WhatsApp'
import { ProductCard } from '@/components/products/ProductCard'
import { useCartStore } from '@/stores/cartStore'
import { useProductStore } from '@/stores/productStore'
import { useCouponStore } from '@/stores/couponStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { calcTotals, validateCoupon, type Totals } from '@/services/mock/shippingService'
import { useTo, toast } from '@/hooks'
import { inr } from '@/utils'

export function useCartTotals(state?: string, express?: boolean): Totals {
  const lines = useCartStore((s) => s.lines); const coupon = useCartStore((s) => s.coupon)
  const products = useProductStore((s) => s.products); const coupons = useCouponStore((s) => s.coupons); const settings = useSettingsStore((s) => s.settings)
  return calcTotals({ lines, products, coupon, coupons, settings, state, express })
}
export const useCartCount = () => useCartStore((s) => s.lines.reduce((n, l) => n + l.qty, 0))

export function waOrderText(t: Totals) {
  return `Hi Nayam Naturals, I would like to order:\n${t.lines.map((l) => `• ${l.product.name} (${l.label}) × ${l.qty} = ${inr(l.price * l.qty)}`).join('\n')}\n\nSubtotal: ${inr(t.subtotal)}${t.discount ? `\nDiscount: −${inr(t.discount)}` : ''}\nShipping: ${t.shipping ? inr(t.shipping) : 'Free'}\nTotal: ${inr(t.total)}\n\nPlease confirm availability and delivery.`
}

export function CouponBox({ t }: { t: Totals }) {
  const [code, setCode] = useState(''); const [err, setErr] = useState('')
  const { coupon, setCoupon } = useCartStore(); const coupons = useCouponStore((s) => s.coupons)
  if (coupon && !t.couponError) return <div className="flex items-center justify-between rounded-theme bg-primary/10 px-3 py-2 text-sm"><span className="flex items-center gap-2"><Tag size={15} /> <b>{coupon}</b> applied — saved {inr(t.discount)}</span><button aria-label="Remove coupon" onClick={() => setCoupon(null)}><X size={16} /></button></div>
  return (
    <form onSubmit={(e) => { e.preventDefault(); const r = validateCoupon(code, t.subtotal, coupons); if (r.ok) { setCoupon(r.coupon!.code); setErr(''); setCode(''); toast(`Coupon ${r.coupon!.code} applied`) } else setErr(r.error!) }}>
      <div className="flex gap-2"><input className="input" placeholder="Coupon code (e.g. WELCOME10)" aria-label="Coupon code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} /><button className="btn btn-outline">Apply</button></div>
      {(err || t.couponError) && <p className="err" role="alert">{err || t.couponError}</p>}
    </form>
  )
}

export function Summary({ t }: { t: Totals }) {
  return (
    <dl className="text-sm space-y-1.5">
      <div className="flex justify-between"><dt>Subtotal</dt><dd>{inr(t.subtotal)}</dd></div>
      {t.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd>−{inr(t.discount)}</dd></div>}
      <div className="flex justify-between"><dt>Shipping</dt><dd>{t.shipping ? inr(t.shipping) : 'Free'}</dd></div>
      {t.freeShipNote && <p className="text-xs text-muted">{t.freeShipNote}</p>}
      <div className="flex justify-between border-t border-line pt-2 text-base font-bold"><dt>Total</dt><dd className="text-primary">{inr(t.total)}</dd></div>
    </dl>
  )
}

export function CartLines({ t, compact = false }: { t: Totals; compact?: boolean }) {
  const { setQty, remove } = useCartStore(); const to = useTo()
  return (
    <ul className="divide-y divide-line">
      {t.lines.map((l) => (
        <li key={l.variantId} className="flex gap-3 py-4">
          <Link to={to(`/product/${l.product.slug}`)} className="h-20 w-20 shrink-0 overflow-hidden rounded-theme"><ProductImage product={l.product} /></Link>
          <div className="flex-1 min-w-0">
            <Link to={to(`/product/${l.product.slug}`)} className="font-semibold text-sm leading-snug hover:text-primary block">{l.product.name}</Link>
            <p className="text-xs text-muted">Weight: {l.label}</p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <Qty value={l.qty} max={Math.max(1, l.available)} onChange={(n) => setQty(l.variantId, n)} />
              <span className="font-bold text-sm">{inr(l.price * l.qty)}</span>
            </div>
            {l.qty >= l.available && <p className="text-[11px] text-amber-700 mt-1">Maximum available quantity reached</p>}
          </div>
          <button aria-label={`Remove ${l.product.name}`} onClick={() => { remove(l.variantId); toast('Removed from cart', 'info') }} className="self-start p-1 text-muted hover:text-red-700"><Trash2 size={16} /></button>
        </li>
      ))}
      {compact && null}
    </ul>
  )
}

export function CartDrawer() {
  const { drawer, setDrawer } = useCartStore(); const t = useCartTotals(); const nav = useNavigate(); const to = useTo()
  const go = (p: string) => { setDrawer(false); nav(to(p)) }
  return (
    <Modal open={drawer} onClose={() => setDrawer(false)} title={`Your cart (${t.lines.length})`} side="right">
      {t.lines.length === 0 ? <Empty icon={<ShoppingBag size={26} />} title="Your cart is empty" text="Discover seeds, nuts and herbal essentials." action={<button className="btn btn-primary" onClick={() => go('/shop')}>Start shopping</button>} /> : (
        <div className="flex flex-col min-h-[calc(100%-56px)]">
          <div className="px-5 flex-1"><CartLines t={t} compact /></div>
          <div className="sticky bottom-0 bg-bg border-t border-line p-5 space-y-3">
            <CouponBox t={t} /><Summary t={t} />
            <button className="btn btn-primary w-full" onClick={() => go('/checkout')}>Proceed to checkout</button>
            <div className="grid grid-cols-2 gap-2"><button className="btn btn-outline btn-sm" onClick={() => go('/cart')}>View cart</button><button className="btn btn-ghost btn-sm border border-line" onClick={() => setDrawer(false)}>Continue shopping</button></div>
            <button className="btn btn-sm w-full bg-[#25D366] text-white" onClick={() => previewWhatsApp(waOrderText(t))}><MessageCircle size={15} /> Order via WhatsApp</button>
          </div>
        </div>)}
    </Modal>
  )
}

export function Recommendations() {
  const lines = useCartStore((s) => s.lines); const products = useProductStore((s) => s.products)
  const rec = products.filter((p) => p.visible && !lines.some((l) => l.productId === p.id) && p.bestseller).slice(0, 4)
  return <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{rec.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}
