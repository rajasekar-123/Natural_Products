import { useState } from 'react'
import { PageHead, Table, Tabs } from './AdminShell'
import { Modal, Confirm, Field, Logo } from '@/components/common/ui'
import { useContentStore } from '@/stores/contentStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { resetDemoData } from '@/stores/persist'
import { toast, useSeo } from '@/hooks'
import { uid, slugify, fmtDate } from '@/utils'
import type { Blog } from '@/types'

export function AdminContent() {
  const [tab, setTab] = useState('Blog posts'); useSeo('Admin · Content')
  return <div><PageHead title="Content" /><Tabs tabs={['Blog posts', 'FAQs', 'Testimonials', 'Policy drafts', 'Homepage']} value={tab} onChange={setTab} />{tab === 'Blog posts' && <Blogs />}{tab === 'FAQs' && <Faqs />}{tab === 'Testimonials' && <Testi />}{tab === 'Policy drafts' && <Policies />}{tab === 'Homepage' && <Home />}</div>
}
function Blogs() {
  const { blogs, upsertBlog, removeBlog } = useContentStore(); const [e, setE] = useState<(Blog & { text: string; isNew?: boolean }) | null>(null); const [del, setDel] = useState<Blog | null>(null); const [err, setErr] = useState('')
  return (<div><button className="btn btn-primary btn-sm mb-4" onClick={() => { setErr(''); setE({ id: uid('b'), slug: '', title: '', excerpt: '', category: 'Recipes', author: 'Nayam Naturals Team', date: new Date().toISOString(), color: '#064E3B', body: [], text: '', isNew: true }) }}>New blog post</button>
    <Table head={['Title', 'Category', 'Date', '']} empty={!blogs.length}>{blogs.map((b) => <tr key={b.id}><td className="px-4 py-3 font-semibold">{b.title}</td><td className="px-4">{b.category}</td><td className="px-4">{fmtDate(b.date)}</td><td className="px-4 text-right"><button className="btn btn-ghost btn-sm" onClick={() => { setErr(''); setE({ ...b, text: b.body.join('\n\n') }) }}>Edit</button><button className="btn btn-ghost btn-sm text-red-700" onClick={() => setDel(b)}>Delete</button></td></tr>)}</Table>
    {e && <Modal open onClose={() => setE(null)} title={e.isNew ? 'New post' : 'Edit post'} wide><form className="p-5 space-y-3" onSubmit={(ev) => { ev.preventDefault(); if (e.title.trim().length < 3 || e.text.trim().length < 10) return setErr('Add a title and some content.'); const { text, isNew, ...rest } = e; upsertBlog({ ...rest, slug: isNew ? slugify(e.title) : e.slug, body: text.split(/\n{2,}/).filter(Boolean), excerpt: e.excerpt || text.slice(0, 100) }); setE(null); toast('Post saved') }}>
      <Field label="Title" value={e.title} onChange={(x: any) => setE({ ...e, title: x.target.value })} /><div className="grid sm:grid-cols-2 gap-3"><Field label="Category" value={e.category} onChange={(x: any) => setE({ ...e, category: x.target.value })} /><Field label="Excerpt" value={e.excerpt} onChange={(x: any) => setE({ ...e, excerpt: x.target.value })} /></div><Field label="Content (blank line = new paragraph)" as="textarea" rows={8} value={e.text} onChange={(x: any) => setE({ ...e, text: x.target.value })} />{err && <p className="err">{err}</p>}<button className="btn btn-primary">Save post</button></form></Modal>}
    <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={() => { removeBlog(del!.id); toast('Post deleted', 'info') }} title="Delete post?" message={`“${del?.title}” will be removed.`} confirmLabel="Delete" danger /></div>)
}
function Faqs() {
  const { content, setContent } = useContentStore(); const [q, setQ] = useState(''); const [a, setA] = useState('')
  return (<div className="max-w-2xl space-y-3">{content.faqs.map((f) => <div key={f.id} className="card p-3 space-y-2"><input className="input" aria-label="Question" value={f.q} onChange={(e) => setContent((c) => ({ ...c, faqs: c.faqs.map((x) => (x.id === f.id ? { ...x, q: e.target.value } : x)) }))} /><textarea className="input" aria-label="Answer" rows={2} value={f.a} onChange={(e) => setContent((c) => ({ ...c, faqs: c.faqs.map((x) => (x.id === f.id ? { ...x, a: e.target.value } : x)) }))} /><button className="text-red-700 text-xs" onClick={() => setContent((c) => ({ ...c, faqs: c.faqs.filter((x) => x.id !== f.id) }))}>Delete FAQ</button></div>)}
    <form className="card p-3 space-y-2" onSubmit={(e) => { e.preventDefault(); if (!q.trim() || !a.trim()) return toast('Enter question and answer', 'err'); setContent((c) => ({ ...c, faqs: [...c.faqs, { id: uid('f'), q, a }] })); setQ(''); setA('') }}><input className="input" placeholder="New question" aria-label="New question" value={q} onChange={(e) => setQ(e.target.value)} /><textarea className="input" placeholder="Answer" aria-label="New answer" rows={2} value={a} onChange={(e) => setA(e.target.value)} /><button className="btn btn-primary btn-sm">Add FAQ</button></form></div>)
}
function Testi() {
  const { content, setContent } = useContentStore()
  return (<div className="max-w-2xl space-y-3">{content.testimonials.map((t) => <div key={t.id} className="card p-3 grid sm:grid-cols-2 gap-2"><input className="input" aria-label="Name" value={t.name} onChange={(e) => setContent((c) => ({ ...c, testimonials: c.testimonials.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)) }))} /><input className="input" aria-label="Place" value={t.place} onChange={(e) => setContent((c) => ({ ...c, testimonials: c.testimonials.map((x) => (x.id === t.id ? { ...x, place: e.target.value } : x)) }))} /><textarea className="input sm:col-span-2" aria-label="Text" rows={2} value={t.text} onChange={(e) => setContent((c) => ({ ...c, testimonials: c.testimonials.map((x) => (x.id === t.id ? { ...x, text: e.target.value } : x)) }))} /><button className="text-red-700 text-xs text-left" onClick={() => setContent((c) => ({ ...c, testimonials: c.testimonials.filter((x) => x.id !== t.id) }))}>Delete</button></div>)}
    <button className="btn btn-outline btn-sm" onClick={() => setContent((c) => ({ ...c, testimonials: [...c.testimonials, { id: uid('t'), name: 'Demo Customer', place: 'City', text: 'Demo testimonial text.' }] }))}>+ Add testimonial</button><p className="text-xs text-muted">Only add testimonials from real, consenting customers at launch. Current items are demo content.</p></div>)
}
function Policies() {
  const { content, setContent } = useContentStore()
  return (<div className="max-w-3xl space-y-4">{Object.entries(content.policies).map(([k, p]) => <div key={k} className="card p-4 space-y-2"><b>{p.title}</b><textarea className="input" rows={5} aria-label={`${p.title} body`} value={p.body} onChange={(e) => setContent((c) => ({ ...c, policies: { ...c.policies, [k]: { ...p, body: e.target.value } } }))} /></div>)}<p className="text-xs text-muted">Edits save instantly and show on the storefront policy pages.</p></div>)
}
function Home() {
  const { content, setContent } = useContentStore()
  return <div className="max-w-2xl"><Field label="Brand story (homepage & About)" as="textarea" rows={5} value={content.home.story} onChange={(e: any) => setContent((c) => ({ ...c, home: { ...c.home, story: e.target.value } }))} /></div>
}

export function AdminSettings() {
  const { settings: s, update } = useSettingsStore(); const [reset, setReset] = useState(false); useSeo('Admin · Settings')
  const num = (v: string) => (v === '' ? 0 : Math.max(0, +v))
  return (
    <div className="max-w-3xl space-y-6"><PageHead title="Settings" sub="Changes apply to the storefront immediately." />
      <section className="card p-5 space-y-3"><h2 className="font-semibold">Store</h2><div className="flex items-center gap-4"><Logo /><p className="text-xs text-muted">Logo preview — place the original logo at <code>public/logo.png</code>.</p></div>
        <div className="grid sm:grid-cols-2 gap-3">{([['name', 'Store name'], ['tagline', 'Tagline'], ['email', 'Email'], ['phone', 'Phone'], ['whatsapp', 'WhatsApp number (digits, with country code)'], ['address', 'Address']] as const).map(([k, l]) => <Field key={k} label={l} value={s.store[k]} onChange={(e: any) => update({ store: { ...s.store, [k]: e.target.value } })} />)}</div></section>
      <section className="card p-5 space-y-3"><h2 className="font-semibold">Shipping rules (mock)</h2><div className="grid sm:grid-cols-2 gap-3">{([['freeAbove', 'Free shipping above ₹'], ['flatRate', 'Flat rate in Tamil Nadu ₹'], ['outsideTNRate', 'Flat rate outside TN ₹'], ['expressSurcharge', 'Express surcharge ₹']] as const).map(([k, l]) => <Field key={k} label={l} type="number" value={s.shipping[k]} onChange={(e: any) => update({ shipping: { ...s.shipping, [k]: num(e.target.value) } })} />)}</div><label className="flex gap-2 text-sm"><input type="checkbox" checked={s.shipping.freeComboTN} onChange={(e) => update({ shipping: { ...s.shipping, freeComboTN: e.target.checked } })} /> Free shipping for the 5 Seeds Combo within Tamil Nadu</label></section>
      <section className="card p-5"><h2 className="font-semibold mb-3">Payment methods</h2><div className="flex flex-wrap gap-5 text-sm">{(Object.keys(s.payments) as (keyof typeof s.payments)[]).map((k) => <label key={k} className="flex gap-2 capitalize"><input type="checkbox" checked={s.payments[k]} onChange={(e) => { if (!e.target.checked && Object.values({ ...s.payments, [k]: false }).every((v) => !v)) return toast('Keep at least one payment method enabled', 'err'); update({ payments: { ...s.payments, [k]: e.target.checked } }) }} />{k}</label>)}</div></section>
      <section className="card p-5 space-y-3"><h2 className="font-semibold">Tax (placeholder)</h2><div className="grid sm:grid-cols-2 gap-3"><Field label="GST % (placeholder)" type="number" value={s.tax.gstPercent} onChange={(e: any) => update({ tax: { ...s.tax, gstPercent: num(e.target.value) } })} /><label className="flex gap-2 text-sm self-end pb-3"><input type="checkbox" checked={s.tax.enabled} onChange={(e) => update({ tax: { ...s.tax, enabled: e.target.checked } })} /> Enabled (not applied in prototype)</label></div><p className="text-xs text-muted">{s.tax.note}</p></section>
      <section className="card p-5 space-y-3"><h2 className="font-semibold">Store preferences</h2><Field label="Low-stock threshold (units)" type="number" value={s.preferences.lowStockThreshold} onChange={(e: any) => update({ preferences: { ...s.preferences, lowStockThreshold: num(e.target.value) } })} /><label className="flex gap-2 text-sm"><input type="checkbox" checked={s.preferences.announcement} onChange={(e) => update({ preferences: { ...s.preferences, announcement: e.target.checked } })} /> Show announcement bar</label></section>
      <section className="card p-5 border-red-300"><h2 className="font-semibold text-red-800">Reset demo data</h2><p className="text-sm text-muted mt-1">Clears all local changes (products, orders, customers, content, cart, sessions) and restores the original mock data.</p><button className="btn mt-3 bg-red-700 text-white" onClick={() => setReset(true)}>Reset demo data…</button></section>
      <Confirm open={reset} onClose={() => setReset(false)} onConfirm={resetDemoData} title="Reset all demo data?" message="This permanently removes every change made in this browser and reloads the prototype with fresh data." confirmLabel="Yes, reset everything" danger /></div>
  )
}
void Table
