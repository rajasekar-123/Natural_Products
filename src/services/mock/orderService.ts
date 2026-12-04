import { useOrderStore } from '@/stores/orderStore'
import { useCartStore } from '@/stores/cartStore'
import { useCouponStore } from '@/stores/couponStore'
import { useProductStore } from '@/stores/productStore'
import { useSettingsStore } from '@/stores/settingsStore'
import type { Address, Order, OrderItem, OrderStatus } from '@/types'
import { ORDER_STATUSES } from '@/types'
import { sleep, downloadFile, inr, fmtDate } from '@/utils'
import { applyOrderStock } from './inventoryService'
import { calcTotals, etaDate } from './shippingService'

export interface PlaceInput { customerId: string | null; name: string; email: string; mobile: string; address: Address; express: boolean; paymentMethod: string; paymentStatus: string }

export async function placeOrder(i: PlaceInput): Promise<Order> {
  await sleep(900)
  const cart = useCartStore.getState(); const st = useSettingsStore.getState().settings
  const t = calcTotals({ lines: cart.lines, products: useProductStore.getState().products, coupon: cart.coupon, coupons: useCouponStore.getState().coupons, settings: st, state: i.address.state, express: i.express })
  if (!t.lines.length) throw new Error('Your cart is empty.')
  const bad = t.lines.find((l) => l.qty > l.available)
  if (bad) throw new Error(`Only ${bad.available} unit(s) of ${bad.product.name} (${bad.label}) are available.`)
  const items: OrderItem[] = t.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, name: l.product.name, label: l.label, price: l.price, qty: l.qty }))
  const orders = useOrderStore.getState().orders
  const n = Math.max(240100, ...orders.map((o) => parseInt(o.id.replace('NN-', '')) || 0)) + 1
  const now = new Date().toISOString()
  const days = i.express ? st.shipping.expressDays : st.shipping.standardDays
  const order: Order = {
    id: `NN-${n}`, customerId: i.customerId, customerName: i.name, email: i.email, mobile: i.mobile, items,
    subtotal: t.subtotal, discount: t.discount, coupon: t.couponError ? null : cart.coupon, shipping: t.shipping, total: t.total, address: i.address,
    delivery: i.express ? 'Express' : 'Standard', payment: { method: i.paymentMethod, status: i.paymentStatus }, status: 'Order Placed',
    statusHistory: [{ status: 'Order Placed', at: now }], tracking: `DEMO${Math.floor(100000 + Math.random() * 899999)}`, createdAt: now, estimatedDelivery: etaDate(days[1]), demo: true,
  }
  useOrderStore.getState().upsert(order)
  applyOrderStock(items, 'reserve', order.id)
  cart.clear()
  return order
}

/** Moves an order to a status; keeps stock reservations consistent. */
export function updateStatus(id: string, status: OrderStatus) {
  const os = useOrderStore.getState(); const o = os.orders.find((x) => x.id === id); if (!o || o.status === status) return
  const wasDone = o.status === 'Delivered' || o.status === 'Cancelled'
  const at = new Date().toISOString()
  let hist = [...o.statusHistory]
  if (status !== 'Cancelled') {
    // fill any skipped intermediate steps so the timeline stays consistent
    const idx = ORDER_STATUSES.indexOf(status as any)
    ORDER_STATUSES.slice(0, idx + 1).forEach((s) => { if (!hist.some((h) => h.status === s)) hist.push({ status: s, at }) })
    hist = hist.filter((h) => h.status !== 'Cancelled')
  } else hist.push({ status, at })
  if (!wasDone && status === 'Delivered') applyOrderStock(o.items, 'commit', o.id)
  if (!wasDone && status === 'Cancelled') applyOrderStock(o.items, 'release', o.id)
  os.patch(id, (x) => ({ ...x, status, statusHistory: hist, payment: status === 'Delivered' && x.payment.method === 'Cash on Delivery' ? { ...x.payment, status: 'Paid' } : status === 'Cancelled' && x.payment.status === 'Paid' ? { ...x.payment, status: 'Refund Pending' } : x.payment }))
}
export const canCancel = (o: Order) => ['Order Placed', 'Confirmed', 'Packed'].includes(o.status)
export const cancelOrder = (id: string) => updateStatus(id, 'Cancelled')
export const setPaymentStatus = (id: string, status: string) => useOrderStore.getState().patch(id, (o) => ({ ...o, payment: { ...o.payment, status } }))
export const simulateRefund = (id: string) => setPaymentStatus(id, 'Refunded')
export const requestReturn = (id: string, reason: string) => useOrderStore.getState().patch(id, (o) => ({ ...o, returnRequest: { at: new Date().toISOString(), reason, status: 'Requested' } }))
export const findOrder = (id: string) => useOrderStore.getState().orders.find((o) => o.id.toLowerCase() === id.trim().toLowerCase())

export function invoiceHtml(o: Order) {
  const rows = o.items.map((i) => `<tr><td>${i.name} (${i.label})</td><td>${i.qty}</td><td>${inr(i.price)}</td><td>${inr(i.price * i.qty)}</td></tr>`).join('')
  return `<!doctype html><html><head><meta charset="utf-8"><title>Invoice ${o.id}</title><style>body{font-family:Arial,sans-serif;max-width:720px;margin:32px auto;color:#222;position:relative}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:left}.wm{position:fixed;top:40%;left:10%;font-size:90px;color:rgba(200,0,0,.12);transform:rotate(-25deg);font-weight:700;pointer-events:none}</style></head><body><div class="wm">DEMO INVOICE</div><h1>Nayam Naturals</h1><p>Demo invoice — not a tax invoice. No real transaction occurred.</p><p><b>Order:</b> ${o.id}<br><b>Date:</b> ${fmtDate(o.createdAt)}<br><b>Customer:</b> ${o.customerName}<br><b>Ship to:</b> ${o.address.house}, ${o.address.street}, ${o.address.city}, ${o.address.state} ${o.address.pincode}</p><table><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr>${rows}</table><p>Subtotal: ${inr(o.subtotal)}<br>Discount: −${inr(o.discount)}<br>Shipping: ${inr(o.shipping)}<br><b>Total: ${inr(o.total)}</b><br>Payment: ${o.payment.method} (${o.payment.status})</p><script>window.onafterprint=()=>{}</script></body></html>`
}
export const downloadInvoice = (o: Order) => downloadFile(`invoice-${o.id}-DEMO.html`, invoiceHtml(o))
export function printInvoice(o: Order) { const w = window.open('', '_blank'); if (w) { w.document.write(invoiceHtml(o)); w.document.close(); w.focus(); w.print() } }
