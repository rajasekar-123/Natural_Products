import { useState } from 'react'
import { PageHead, Table, Pill } from './AdminShell'
import { statusTone } from './Dashboard'
import { Modal, Confirm } from '@/components/common/ui'
import { OrderTimeline } from '@/pages/customer/Misc'
import { useOrderStore } from '@/stores/orderStore'
import { updateStatus, setPaymentStatus, simulateRefund, downloadInvoice, printInvoice } from '@/services/mock/orderService'
import { toast, useSeo } from '@/hooks'
import { inr, fmtDate } from '@/utils'
import { ORDER_STATUSES, type OrderStatus } from '@/types'

const PAY = ['Pending', 'Paid', 'Failed', 'Refund Pending', 'Refunded']
export default function AdminOrders() {
  const orders = useOrderStore((s) => s.orders); const [q, setQ] = useState(''); const [st, setSt] = useState(''); const [pay, setPay] = useState(''); const [openId, setOpenId] = useState<string | null>(null); const [cancel, setCancel] = useState(false); const [refund, setRefund] = useState(false)
  useSeo('Admin · Orders')
  const list = orders.filter((o) => (!q || (o.id + o.customerName + o.email).toLowerCase().includes(q.toLowerCase())) && (!st || o.status === st) && (!pay || o.payment.status === pay))
  const o = orders.find((x) => x.id === openId)
  return (
    <div><PageHead title="Orders" sub={`${list.length} of ${orders.length} orders`} />
      <div className="flex flex-wrap gap-2 mb-4"><input className="input max-w-xs" placeholder="Search order, name, email" aria-label="Search orders" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Filter by status" className="input !w-auto" value={st} onChange={(e) => setSt(e.target.value)}><option value="">All statuses</option>{[...ORDER_STATUSES, 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select><select aria-label="Filter by payment" className="input !w-auto" value={pay} onChange={(e) => setPay(e.target.value)}><option value="">All payments</option>{PAY.map((s) => <option key={s}>{s}</option>)}</select></div>
      <Table head={['Order', 'Customer', 'Date', 'Total', 'Payment', 'Status', '']} empty={!list.length}>{list.map((x) => <tr key={x.id}><td className="px-4 py-3 font-mono">{x.id}</td><td className="px-4">{x.customerName}</td><td className="px-4">{fmtDate(x.createdAt)}</td><td className="px-4">{inr(x.total)}</td><td className="px-4"><Pill tone={x.payment.status === 'Paid' ? 'green' : x.payment.status === 'Failed' ? 'red' : 'amber'}>{x.payment.status}</Pill></td><td className="px-4"><Pill tone={statusTone(x.status)}>{x.status}</Pill></td><td className="px-4"><button className="btn btn-outline btn-sm" onClick={() => setOpenId(x.id)}>Manage</button></td></tr>)}</Table>
      {o && <Modal open onClose={() => setOpenId(null)} title={`Order ${o.id}`} wide><div className="p-5 space-y-5">
        <OrderTimeline o={o} />
        <div className="grid md:grid-cols-2 gap-5 text-sm"><div><b>Customer</b><p className="text-muted">{o.customerName}<br />{o.email} · {o.mobile}<br />{o.address.house}, {o.address.street}, {o.address.city} {o.address.pincode}</p><p className="mt-2 text-muted">Delivery: {o.delivery} · Tracking: {o.tracking}</p>{o.returnRequest && <p className="mt-2 text-amber-700">Return requested: “{o.returnRequest.reason}”</p>}</div>
          <div><ul className="divide-y divide-line">{o.items.map((i) => <li key={i.variantId} className="py-1.5 flex justify-between"><span>{i.name} ({i.label}) × {i.qty}</span><span>{inr(i.price * i.qty)}</span></li>)}</ul><p className="flex justify-between font-bold mt-2"><span>Total</span><span>{inr(o.total)}</span></p>{o.coupon && <p className="text-xs text-muted">Coupon {o.coupon}: −{inr(o.discount)}</p>}</div></div>
        <div className="grid sm:grid-cols-2 gap-4"><div><label className="label" htmlFor="os">Order status</label><select id="os" className="input" value={o.status} onChange={(e) => { updateStatus(o.id, e.target.value as OrderStatus); toast(`Status → ${e.target.value}`) }}>{[...ORDER_STATUSES, 'Cancelled'].map((s) => <option key={s}>{s}</option>)}</select></div>
          <div><label className="label" htmlFor="ps">Payment status</label><select id="ps" className="input" value={o.payment.status} onChange={(e) => { setPaymentStatus(o.id, e.target.value); toast('Payment status updated') }}>{PAY.map((s) => <option key={s}>{s}</option>)}</select></div></div>
        <div className="flex flex-wrap gap-2"><button className="btn btn-outline btn-sm" disabled={o.status === 'Cancelled' || o.status === 'Delivered'} onClick={() => setCancel(true)}>Cancel order</button><button className="btn btn-outline btn-sm" disabled={o.payment.status === 'Refunded' || o.payment.status === 'Pending'} onClick={() => setRefund(true)}>Simulate refund</button><button className="btn btn-ghost btn-sm border border-line" onClick={() => downloadInvoice(o)}>Download invoice</button><button className="btn btn-ghost btn-sm border border-line" onClick={() => printInvoice(o)}>Print invoice</button></div>
        <Confirm open={cancel} onClose={() => setCancel(false)} onConfirm={() => { updateStatus(o.id, 'Cancelled'); toast('Order cancelled', 'info') }} title="Cancel order?" message="Reserved stock will be released." confirmLabel="Cancel order" danger />
        <Confirm open={refund} onClose={() => setRefund(false)} onConfirm={() => { simulateRefund(o.id); toast('Refund simulated — no money moved') }} title="Simulate refund?" message={`Marks ${inr(o.total)} as refunded. No real transaction occurs.`} confirmLabel="Refund" /></div></Modal>}
    </div>
  )
}
