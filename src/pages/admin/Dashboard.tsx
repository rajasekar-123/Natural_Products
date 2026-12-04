import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from 'recharts'
import { IndianRupee, ShoppingCart, Users, Package, TrendingUp, Clock, AlertTriangle } from 'lucide-react'
import { PageHead, Table, Pill } from './AdminShell'
import { useOrderStore } from '@/stores/orderStore'
import { useCustomerStore } from '@/stores/customerStore'
import { useProductStore, availableOf } from '@/stores/productStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { inr, fmtDate } from '@/utils'
import { useSeo } from '@/hooks'

export const statusTone = (s: string) => (s === 'Delivered' ? 'green' : s === 'Cancelled' ? 'red' : s === 'Order Placed' ? 'amber' : 'blue') as 'green' | 'red' | 'amber' | 'blue'

export default function Dashboard() {
  const orders = useOrderStore((s) => s.orders); const customers = useCustomerStore((s) => s.customers); const products = useProductStore((s) => s.products); const th = useSettingsStore((s) => s.settings.preferences.lowStockThreshold)
  useSeo('Admin dashboard')
  const d = useMemo(() => {
    const valid = orders.filter((o) => o.status !== 'Cancelled'); const revenue = valid.reduce((s, o) => s + o.total, 0)
    const days = Array.from({ length: 14 }).map((_, i) => { const dt = new Date(Date.now() - (13 - i) * 86400000); return { key: dt.toDateString(), label: dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), revenue: 0, orders: 0 } })
    valid.forEach((o) => { const x = days.find((d) => d.key === new Date(o.createdAt).toDateString()); if (x) { x.revenue += o.total; x.orders++ } })
    const sold: Record<string, number> = {}; valid.forEach((o) => o.items.forEach((i) => (sold[i.name] = (sold[i.name] ?? 0) + i.qty)))
    const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, qty]) => ({ name: name.length > 18 ? name.slice(0, 17) + '…' : name, qty }))
    const low = products.flatMap((p) => p.variants.filter((v) => availableOf(v) <= th).map((v) => ({ p, v })))
    return { revenue, days, top, low, pending: orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length, aov: valid.length ? revenue / valid.length : 0 }
  }, [orders, products, th])
  const kpis = [[IndianRupee, 'Total revenue', inr(d.revenue)], [ShoppingCart, 'Total orders', orders.length], [Users, 'Customers', customers.length], [Package, 'Products', products.length], [TrendingUp, 'Avg. order value', inr(d.aov)], [Clock, 'Pending orders', d.pending], [AlertTriangle, 'Low-stock items', d.low.length]] as const
  return (
    <div><PageHead title="Dashboard" sub="Live from local demo data — updates as orders and stock change." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">{kpis.map(([I, l, v]) => <div key={l} className="card p-4"><div className="flex justify-between text-muted text-xs">{l}<I size={16} className="text-primary" /></div><p className="text-2xl font-bold mt-2">{v}</p></div>)}</div>
      <div className="grid lg:grid-cols-5 gap-5 mt-6">
        <div className="card p-5 lg:col-span-3"><h2 className="font-semibold mb-3">Revenue — last 14 days</h2><div className="h-64"><ResponsiveContainer><AreaChart data={d.days} margin={{ left: -10, right: 8 }}><defs><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#064E3B" stopOpacity={0.35} /><stop offset="100%" stopColor="#064E3B" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#0001" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 11 }} interval={1} /><YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v}`} /><Tooltip formatter={(v: any) => inr(Number(v))} /><Area dataKey="revenue" stroke="#064E3B" strokeWidth={2} fill="url(#rv)" name="Revenue" /></AreaChart></ResponsiveContainer></div></div>
        <div className="card p-5 lg:col-span-2"><h2 className="font-semibold mb-3">Best-selling products (units)</h2><div className="h-64"><ResponsiveContainer><BarChart data={d.top} layout="vertical" margin={{ left: 10 }}><CartesianGrid strokeDasharray="3 3" stroke="#0001" horizontal={false} /><XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} /><YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="qty" fill="#C9A84C" name="Units sold" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></div></div></div>
      <div className="grid lg:grid-cols-5 gap-5 mt-6"><div className="lg:col-span-3"><div className="flex justify-between mb-2"><h2 className="font-semibold">Recent orders</h2><Link className="text-sm text-primary" to="/admin/orders">View all →</Link></div>
        <Table head={['Order', 'Customer', 'Date', 'Total', 'Status']}>{orders.slice(0, 6).map((o) => <tr key={o.id}><td className="px-4 py-3 font-mono">{o.id}</td><td className="px-4">{o.customerName}</td><td className="px-4">{fmtDate(o.createdAt)}</td><td className="px-4">{inr(o.total)}</td><td className="px-4"><Pill tone={statusTone(o.status)}>{o.status}</Pill></td></tr>)}</Table></div>
        <div className="lg:col-span-2"><h2 className="font-semibold mb-2">Low stock</h2><div className="card divide-y divide-line">{d.low.length === 0 ? <p className="p-5 text-sm text-muted">All stocked up.</p> : d.low.slice(0, 7).map(({ p, v }) => <div key={v.id} className="p-3 flex justify-between text-sm"><span>{p.name} <span className="text-muted">({v.label})</span></span><Pill tone={availableOf(v) === 0 ? 'red' : 'amber'}>{availableOf(v) === 0 ? 'Out' : `${availableOf(v)} left`}</Pill></div>)}</div></div></div>
    </div>
  )
}
