import { useState } from 'react'
import { PageHead, Table, Pill, Tabs } from './AdminShell'
import { Modal, Confirm, Field } from '@/components/common/ui'
import { useCouponStore } from '@/stores/couponStore'
import { useContentStore } from '@/stores/contentStore'
import { useProductStore } from '@/stores/productStore'
import { useLeadStore } from '@/stores/leadStore'
import { toast, useSeo } from '@/hooks'
import { fmtDateTime, uid } from '@/utils'
import type { Coupon } from '@/types'

export default function AdminMarketing() {
  const [tab, setTab] = useState('Coupons'); useSeo('Admin · Marketing')
  return <div><PageHead title="Marketing" /><Tabs tabs={['Coupons', 'Banners', 'Featured products', 'Homepage offers', 'Subscribers', 'Enquiries']} value={tab} onChange={setTab} />
    {tab === 'Coupons' && <Coupons />}{tab === 'Banners' && <Banners />}{tab === 'Featured products' && <Featured />}{tab === 'Homepage offers' && <Offers />}{tab === 'Subscribers' && <Subs />}{tab === 'Enquiries' && <Enq />}</div>
}

function Coupons() {
  const { coupons, upsert, remove, toggle } = useCouponStore(); const [e, setE] = useState<{ c: Coupon; old?: string } | null>(null); const [del, setDel] = useState<string | null>(null); const [err, setErr] = useState('')
  return (<div><button className="btn btn-primary btn-sm mb-4" onClick={() => { setErr(''); setE({ c: { code: '', type: 'percent', value: 10, minOrder: 0, active: true, description: '' } }) }}>Create coupon</button>
    <Table head={['Code', 'Discount', 'Min order', 'Status', '']} empty={!coupons.length}>{coupons.map((c) => <tr key={c.code}><td className="px-4 py-3 font-mono font-bold">{c.code}</td><td className="px-4">{c.type === 'percent' ? `${c.value}%` : `₹${c.value}`}</td><td className="px-4">₹{c.minOrder}</td><td className="px-4"><button onClick={() => toggle(c.code)} aria-label={`Toggle ${c.code}`}><Pill tone={c.active ? 'green' : 'gray'}>{c.active ? 'Enabled' : 'Disabled'}</Pill></button></td><td className="px-4 text-right"><button className="btn btn-ghost btn-sm" onClick={() => { setErr(''); setE({ c: { ...c }, old: c.code }) }}>Edit</button><button className="btn btn-ghost btn-sm text-red-700" onClick={() => setDel(c.code)}>Delete</button></td></tr>)}</Table>
    {e && <Modal open onClose={() => setE(null)} title={e.old ? 'Edit coupon' : 'Create coupon'}><form className="p-5 space-y-3" onSubmit={(ev) => { ev.preventDefault(); const code = e.c.code.trim().toUpperCase(); if (!/^[A-Z0-9]{3,15}$/.test(code)) return setErr('Code: 3–15 letters/numbers.'); if (!(e.c.value > 0) || (e.c.type === 'percent' && e.c.value > 100)) return setErr('Enter a valid discount value.'); if (!e.old && coupons.some((c) => c.code === code)) return setErr('Code already exists.'); upsert({ ...e.c, code }, e.old); setE(null); toast('Coupon saved') }}>
      <Field label="Code" value={e.c.code} onChange={(x: any) => setE({ ...e, c: { ...e.c, code: x.target.value.toUpperCase() } })} /><div className="grid grid-cols-2 gap-3"><Field label="Type" as="select" value={e.c.type} onChange={(x: any) => setE({ ...e, c: { ...e.c, type: x.target.value } })}><option value="percent">Percent %</option><option value="flat">Flat ₹</option></Field><Field label="Value" type="number" value={e.c.value} onChange={(x: any) => setE({ ...e, c: { ...e.c, value: +x.target.value } })} /></div>
      <Field label="Minimum order ₹" type="number" value={e.c.minOrder} onChange={(x: any) => setE({ ...e, c: { ...e.c, minOrder: +x.target.value } })} /><Field label="Description" value={e.c.description} onChange={(x: any) => setE({ ...e, c: { ...e.c, description: x.target.value } })} />{err && <p className="err">{err}</p>}<button className="btn btn-primary w-full">Save coupon</button></form></Modal>}
    <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={() => { remove(del!); toast('Coupon deleted', 'info') }} title="Delete coupon?" message={`${del} will stop working immediately.`} confirmLabel="Delete" danger /></div>)
}
function Banners() {
  const { banners, setBanners } = useContentStore(); const up = (id: string, p: Partial<(typeof banners)[0]>) => setBanners(banners.map((b) => (b.id === id ? { ...b, ...p } : b)))
  return (<div className="space-y-3">{banners.map((b) => <div key={b.id} className="card p-4 grid md:grid-cols-[1fr_1fr_auto] gap-3 items-end"><Field label="Title" value={b.title} onChange={(e: any) => up(b.id, { title: e.target.value })} /><Field label="Subtitle" value={b.subtitle} onChange={(e: any) => up(b.id, { subtitle: e.target.value })} /><label className="flex gap-2 text-sm pb-3"><input type="checkbox" checked={b.active} onChange={(e) => up(b.id, { active: e.target.checked })} />Active</label></div>)}
    <button className="btn btn-outline btn-sm" onClick={() => setBanners([...banners, { id: uid('bn'), title: 'New banner', subtitle: 'Edit me', cta: 'Shop now', link: '/shop', active: false }])}>+ Add banner</button><p className="text-xs text-muted">Banner copy is stored locally. The announcement bar uses “Homepage offers”.</p></div>)
}
function Featured() {
  const { products, patchProduct } = useProductStore()
  return <Table head={['Product', 'Featured', 'Best seller', 'New arrival']}>{products.map((p) => <tr key={p.id}><td className="px-4 py-2.5 font-semibold">{p.name}</td>{(['featured', 'bestseller', 'isNew'] as const).map((k) => <td key={k} className="px-4"><input type="checkbox" aria-label={`${k} ${p.name}`} checked={p[k]} onChange={(e) => patchProduct(p.id, (x) => ({ ...x, [k]: e.target.checked }))} /></td>)}</tr>)}</Table>
}
function Offers() {
  const { content, setContent } = useContentStore(); const [txt, setTxt] = useState('')
  return (<div className="max-w-xl space-y-3"><p className="text-sm text-muted">These rotate in the storefront announcement bar.</p>{content.announcements.map((a, i) => <div key={i} className="flex gap-2"><input className="input" aria-label={`Offer ${i + 1}`} value={a} onChange={(e) => setContent((c) => ({ ...c, announcements: c.announcements.map((x, j) => (j === i ? e.target.value : x)) }))} /><button className="btn btn-ghost text-red-700" onClick={() => setContent((c) => ({ ...c, announcements: c.announcements.filter((_, j) => j !== i) }))}>Remove</button></div>)}
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!txt.trim()) return; setContent((c) => ({ ...c, announcements: [...c.announcements, txt.trim()] })); setTxt('') }}><input className="input" aria-label="New offer" placeholder="New offer text" value={txt} onChange={(e) => setTxt(e.target.value)} /><button className="btn btn-primary">Add</button></form></div>)
}
function Subs() { const s = useLeadStore((x) => x.subscribers); return <Table head={['Email', 'Subscribed']} empty={!s.length}>{s.map((x) => <tr key={x.email}><td className="px-4 py-3">{x.email}</td><td className="px-4">{fmtDateTime(x.at)}</td></tr>)}</Table> }
function Enq() { const s = useLeadStore((x) => x.enquiries); return <Table head={['From', 'Type', 'Message', 'When']} empty={!s.length}>{s.map((x) => <tr key={x.id}><td className="px-4 py-3">{x.name}<br /><span className="text-muted">{x.email}</span></td><td className="px-4">{x.kind}</td><td className="px-4 max-w-md">{x.message}</td><td className="px-4">{fmtDateTime(x.at)}</td></tr>)}</Table> }
