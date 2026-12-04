import { useState } from 'react'
import { PageHead, Table, Pill, Tabs } from './AdminShell'
import { statusTone } from './Dashboard'
import { Modal } from '@/components/common/ui'
import { useProductStore, availableOf } from '@/stores/productStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useOrderStore } from '@/stores/orderStore'
import { adjustStock } from '@/services/mock/inventoryService'
import { toast, useSeo } from '@/hooks'
import { fmtDateTime, fmtDate, inr } from '@/utils'

export function AdminInventory() {
  const products = useProductStore((s) => s.products); const history = useInventoryStore((s) => s.history); const th = useSettingsStore((s) => s.settings.preferences.lowStockThreshold)
  const [tab, setTab] = useState('Stock'); const [f, setF] = useState(''); const [q, setQ] = useState(''); const [adj, setAdj] = useState<{ pid: string; vid: string } | null>(null); const [mode, setMode] = useState<'add' | 'remove' | 'set'>('add'); const [qty, setQty] = useState('0'); const [reason, setReason] = useState(''); const [err, setErr] = useState('')
  useSeo('Admin · Inventory')
  const rows = products.flatMap((p) => p.variants.map((v) => ({ p, v, a: availableOf(v) }))).filter(({ p, a }) => (!q || p.name.toLowerCase().includes(q.toLowerCase())) && (f === '' || (f === 'low' && a > 0 && a <= th) || (f === 'out' && a === 0)))
  const cur = adj ? products.find((p) => p.id === adj.pid)?.variants.find((v) => v.id === adj.vid) : null
  return (
    <div><PageHead title="Inventory" sub={`Low-stock threshold: ${th} units (change in Settings)`} /><Tabs tabs={['Stock', 'History']} value={tab} onChange={setTab} />
      {tab === 'Stock' ? <><div className="flex flex-wrap gap-2 mb-4"><input className="input max-w-xs" placeholder="Search products" aria-label="Search inventory" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Stock filter" className="input !w-auto" value={f} onChange={(e) => setF(e.target.value)}><option value="">All</option><option value="low">Low stock</option><option value="out">Out of stock</option></select></div>
        <Table head={['Product', 'Variant', 'On hand', 'Reserved', 'Available', 'Status', '']} empty={!rows.length}>{rows.map(({ p, v, a }) => <tr key={v.id}><td className="px-4 py-3 font-semibold">{p.name}</td><td className="px-4">{v.label}</td><td className="px-4">{v.stock}</td><td className="px-4">{v.reserved}</td><td className="px-4 font-bold">{a}</td><td className="px-4"><Pill tone={a === 0 ? 'red' : a <= th ? 'amber' : 'green'}>{a === 0 ? 'Out of stock' : a <= th ? 'Low' : 'OK'}</Pill></td><td className="px-4"><button className="btn btn-outline btn-sm" onClick={() => { setAdj({ pid: p.id, vid: v.id }); setMode('add'); setQty('0'); setReason(''); setErr('') }}>Adjust</button></td></tr>)}</Table></>
        : <Table head={['When', 'Item', 'Change', 'On hand after', 'Reason']} empty={!history.length}>{history.map((h) => <tr key={h.id}><td className="px-4 py-3">{fmtDateTime(h.at)}</td><td className="px-4">{h.label}</td><td className="px-4">{h.delta > 0 ? `+${h.delta}` : h.delta}</td><td className="px-4">{h.after}</td><td className="px-4 text-muted">{h.reason}</td></tr>)}</Table>}
      {adj && cur && <Modal open onClose={() => setAdj(null)} title="Adjust stock"><form className="p-5 space-y-3" onSubmit={(e) => { e.preventDefault(); const r = adjustStock(adj.pid, adj.vid, mode, Number(qty), reason); if (!r.ok) return setErr(r.error!); toast('Stock updated'); setAdj(null) }}>
        <p className="text-sm">On hand: <b>{cur.stock}</b> · Reserved: <b>{cur.reserved}</b></p>
        <div><label className="label" htmlFor="m">Action</label><select id="m" className="input" value={mode} onChange={(e) => setMode(e.target.value as any)}><option value="add">Add stock</option><option value="remove">Remove stock</option><option value="set">Set exact quantity</option></select></div>
        <div><label className="label" htmlFor="q">Quantity</label><input id="q" type="number" min={0} className="input" value={qty} onChange={(e) => setQty(e.target.value)} /></div>
        <div><label className="label" htmlFor="r">Reason</label><input id="r" className="input" placeholder="e.g. New batch received" value={reason} onChange={(e) => setReason(e.target.value)} /></div>
        {err && <p className="err" role="alert">{err}</p>}<button className="btn btn-primary w-full">Save adjustment</button></form></Modal>}</div>
  )
}

export function AdminCustomers() {
  const customers = useCustomerStore((s) => s.customers); const orders = useOrderStore((s) => s.orders); const [q, setQ] = useState(''); const [seg, setSeg] = useState(''); const [open, setOpen] = useState<string | null>(null)
  useSeo('Admin · Customers')
  const stats = (id: string) => { const os = orders.filter((o) => o.customerId === id); return { os, spent: os.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0) } }
  const list = customers.filter((c) => (!q || (c.name + c.email + c.mobile).toLowerCase().includes(q.toLowerCase())) && (!seg || c.segment === seg)); const c = customers.find((x) => x.id === open)
  return (
    <div><PageHead title="Customers" sub="Segments are demo labels" /><div className="flex flex-wrap gap-2 mb-4"><input className="input max-w-xs" placeholder="Search customers" aria-label="Search customers" value={q} onChange={(e) => setQ(e.target.value)} /><select aria-label="Segment" className="input !w-auto" value={seg} onChange={(e) => setSeg(e.target.value)}><option value="">All segments</option>{['VIP', 'Regular', 'New', 'At risk'].map((s) => <option key={s}>{s}</option>)}</select></div>
      <Table head={['Customer', 'Contact', 'Segment', 'Orders', 'Spent', 'Joined', '']} empty={!list.length}>{list.map((x) => { const s = stats(x.id); return <tr key={x.id}><td className="px-4 py-3 font-semibold">{x.name}</td><td className="px-4 text-muted">{x.email}<br />{x.mobile}</td><td className="px-4"><Pill tone={x.segment === 'VIP' ? 'amber' : x.segment === 'At risk' ? 'red' : x.segment === 'New' ? 'blue' : 'gray'}>{x.segment}</Pill></td><td className="px-4">{s.os.length}</td><td className="px-4">{inr(s.spent)}</td><td className="px-4">{fmtDate(x.joinedAt)}</td><td className="px-4"><button className="btn btn-outline btn-sm" onClick={() => setOpen(x.id)}>Profile</button></td></tr> })}</Table>
      {c && <Modal open onClose={() => setOpen(null)} title={c.name} wide><div className="p-5 space-y-4 text-sm"><p className="text-muted">{c.email} · {c.mobile} · {c.segment}</p><div><b>Addresses</b><ul className="text-muted mt-1">{c.addresses.map((a) => <li key={a.id}>{a.type}: {a.house}, {a.street}, {a.city} {a.pincode}</li>)}{!c.addresses.length && <li>None</li>}</ul></div><div><b>Order history</b><Table head={['Order', 'Date', 'Total', 'Status']} empty={!stats(c.id).os.length}>{stats(c.id).os.map((o) => <tr key={o.id}><td className="px-4 py-2 font-mono">{o.id}</td><td className="px-4">{fmtDate(o.createdAt)}</td><td className="px-4">{inr(o.total)}</td><td className="px-4"><Pill tone={statusTone(o.status)}>{o.status}</Pill></td></tr>)}</Table></div></div></Modal>}</div>
  )
}
