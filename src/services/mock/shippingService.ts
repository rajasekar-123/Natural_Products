import type { CartLine, Coupon, Product, Settings } from '@/types'
import { sleep } from '@/utils'

export interface PincodeResult { ok: boolean; zone: 'Tamil Nadu' | 'Rest of India' | null; days: [number, number] | null; message: string }
/** Mock delivery rules. Replace with a courier/serviceability API in Phase 2. */
export async function checkPincode(pin: string, s: Settings): Promise<PincodeResult> {
  await sleep(450)
  if (!/^\d{6}$/.test(pin)) return { ok: false, zone: null, days: null, message: 'Enter a valid 6-digit pincode.' }
  if (/^6[0-4]/.test(pin)) return { ok: true, zone: 'Tamil Nadu', days: s.shipping.standardDays as [number, number], message: `Delivery available in Tamil Nadu — ${s.shipping.standardDays[0]}–${s.shipping.standardDays[1]} days (demo).` }
  if (pin.startsWith('9') ) return { ok: false, zone: null, days: null, message: 'Sorry, delivery is not available at this pincode (demo rule).' }
  return { ok: true, zone: 'Rest of India', days: [5, 8], message: 'Delivery available — 5–8 days (demo).' }
}
export function etaDate(days: number) { return new Date(Date.now() + days * 86400000).toISOString() }

export interface Totals { subtotal: number; discount: number; shipping: number; total: number; couponError?: string; freeShipNote?: string; lines: (CartLine & { product: Product; label: string; price: number; mrp?: number; available: number })[] }

export function validateCoupon(code: string, subtotal: number, coupons: Coupon[]): { ok: boolean; coupon?: Coupon; error?: string } {
  const c = coupons.find((x) => x.code === code.trim().toUpperCase())
  if (!c) return { ok: false, error: 'Invalid coupon code. Try WELCOME10, NAYAM50 or SEEDS5.' }
  if (!c.active) return { ok: false, error: 'This coupon is currently disabled or expired.' }
  if (subtotal < c.minOrder) return { ok: false, error: `Add ₹${c.minOrder - subtotal} more to use ${c.code} (minimum ₹${c.minOrder}).` }
  return { ok: true, coupon: c }
}

/** Single source of truth for cart/checkout pricing. */
export function calcTotals(a: { lines: CartLine[]; products: Product[]; coupon: string | null; coupons: Coupon[]; settings: Settings; state?: string; express?: boolean }): Totals {
  const lines = a.lines.flatMap((l) => {
    const product = a.products.find((p) => p.id === l.productId); const v = product?.variants.find((x) => x.id === l.variantId)
    return product && v ? [{ ...l, product, label: v.label, price: v.price, mrp: v.mrp, available: Math.max(0, v.stock - v.reserved) }] : []
  })
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  let discount = 0; let couponError: string | undefined
  if (a.coupon) {
    const r = validateCoupon(a.coupon, subtotal, a.coupons)
    if (r.ok && r.coupon) discount = Math.min(subtotal, r.coupon.type === 'percent' ? Math.round((subtotal * r.coupon.value) / 100) : r.coupon.value)
    else couponError = r.error
  }
  const sh = a.settings.shipping
  const inTN = !a.state || a.state === 'Tamil Nadu'
  const shippable = lines.filter((l) => !(sh.freeComboTN && l.product.freeShipTN && inTN))
  const shippableSub = shippable.reduce((s, l) => s + l.price * l.qty, 0)
  let shipping = 0; let freeShipNote: string | undefined
  if (lines.length && shippable.length) {
    const base = inTN ? sh.flatRate : sh.outsideTNRate
    shipping = shippableSub >= sh.freeAbove ? 0 : base
    if (shipping === 0) freeShipNote = `Free shipping on orders above ₹${sh.freeAbove}`
  } else if (lines.length) freeShipNote = 'Free shipping across Tamil Nadu on the 5 Seeds Combo'
  if (a.express && lines.length) shipping += sh.expressSurcharge
  return { subtotal, discount, shipping, total: Math.max(0, subtotal - discount + shipping), couponError, freeShipNote, lines }
}
