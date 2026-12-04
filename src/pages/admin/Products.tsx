import { useState } from 'react'
import { Plus, Trash2, Pencil, Upload, X } from 'lucide-react'
import { PageHead, Table, Pill } from './AdminShell'
import { Modal, Confirm, Field } from '@/components/common/ui'
import { ProductImage } from '@/components/common/ProductImage'
import { useProductStore, availableOf } from '@/stores/productStore'
import { toast, useSeo } from '@/hooks'
import { inr, slugify, uid, fileToDataUrl } from '@/utils'
import type { Product, Variant, Category } from '@/types'

const blank = (cat: string): Product => ({
  id: uid('p'), slug: '', name: '', category: cat, group: 'other', kind: 'seed', color: '#6f8f2e', short: '', description: '', images: [], variants: [{ id: uid('v'), label: '250 g', grams: 250, price: 100, stock: 20, reserved: 0 }],
  rating: 4.5, reviewCount: 0, popularity: 50, createdAt: new Date().toISOString(), featured: false, bestseller: false, isNew: true, visible: true, tags: [],
  ingredients: '', nutrition: 'Nutritional information: [placeholder]', storage: 'Store in a cool, dry place.', usage: '', allergens: '[Placeholder]', faqs: [],
})

export default function AdminProducts() {
  const { products, categories, upsertProduct, removeProduct } = useProductStore(); const [q, setQ] = useState(''); const [edit, setEdit] = useState<Product | null>(null); const [del, setDel] = useState<Product | null>(null); const [cats, setCats] = useState(false)
  useSeo('Admin · Products')
  const list = products.filter((p) => (p.name + p.category).toLowerCase().includes(q.toLowerCase()))
  return (
    <div><PageHead title="Products" sub={`${products.length} products`}><button className="btn btn-outline btn-sm" onClick={() => setCats(true)}>Manage categories</button><button className="btn btn-primary btn-sm" onClick={() => setEdit(blank(categories[0]?.slug ?? ''))}><Plus size={15} /> Add product</button></PageHead>
      <input className="input max-w-sm mb-4" placeholder="Search products…" aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
      <Table head={['Product', 'Category', 'Price', 'Available', 'Flags', '']} empty={!list.length}>{list.map((p) => <tr key={p.id}>
        <td className="px-4 py-3"><div className="flex items-center gap-3"><span className="h-10 w-10 rounded overflow-hidden shrink-0"><ProductImage product={p} /></span><span className="font-semibold">{p.name}</span></div></td>
        <td className="px-4 capitalize">{p.category.replace(/-/g, ' ')}</td><td className="px-4">{inr(Math.min(...p.variants.map((v) => v.price)))}{p.variants.length > 1 && '+'}</td><td className="px-4">{p.variants.reduce((s, v) => s + availableOf(v), 0)}</td>
        <td className="px-4"><div className="flex gap-1 flex-wrap">{!p.visible && <Pill tone="gray">Hidden</Pill>}{p.featured && <Pill tone="amber">Featured</Pill>}{p.bestseller && <Pill tone="green">Best seller</Pill>}</div></td>
        <td className="px-4 text-right whitespace-nowrap"><button aria-label={`Edit ${p.name}`} className="p-2" onClick={() => setEdit(structuredClone(p))}><Pencil size={16} /></button><button aria-label={`Delete ${p.name}`} className="p-2 text-red-700" onClick={() => setDel(p)}><Trash2 size={16} /></button></td></tr>)}</Table>
      {edit && <Editor p={edit} onClose={() => setEdit(null)} onSave={(p) => { upsertProduct(p); setEdit(null); toast('Product saved — storefront updated') }} />}
      <Confirm open={!!del} onClose={() => setDel(null)} onConfirm={() => { removeProduct(del!.id); toast('Product deleted', 'info') }} title="Delete product?" message={`“${del?.name}” will be removed from the storefront.`} confirmLabel="Delete" danger />
      <CategoryManager open={cats} onClose={() => setCats(false)} /></div>
  )
}

function Editor({ p: init, onSave, onClose }: { p: Product; onSave: (p: Product) => void; onClose: () => void }) {
  const [p, setP] = useState(init); const cats = useProductStore((s) => s.categories); const isNew = !useProductStore.getState().products.some((x) => x.id === init.id); const [err, setErr] = useState('')
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }))
  const setV = (i: number, patch: Partial<Variant>) => set('variants', p.variants.map((v, j) => (j === i ? { ...v, ...patch } : v)))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (p.name.trim().length < 2) return setErr('Product name is required.')
    if (!p.variants.length) return setErr('Add at least one weight variant.')
    for (const v of p.variants) { if (!v.label.trim()) return setErr('Every variant needs a label.'); if (!(v.price > 0)) return setErr('Prices must be greater than 0.'); if (v.mrp && v.mrp < v.price) return setErr('MRP cannot be lower than the selling price.'); if (v.stock < 0 || !Number.isInteger(v.stock)) return setErr('Stock must be a whole number ≥ 0.'); if (v.stock < v.reserved) return setErr(`Stock for ${v.label} cannot be below reserved units (${v.reserved}).`) }
    const cat = cats.find((c) => c.slug === p.category)
    onSave({ ...p, slug: isNew || !p.slug ? slugify(p.name) : p.slug, group: cat?.group ?? p.group, short: p.short || p.name, description: p.description || p.short })
  }
  return (
    <Modal open onClose={onClose} title={isNew ? 'Add product' : `Edit ${init.name}`} wide>
      <form className="p-5 grid md:grid-cols-2 gap-4" onSubmit={submit}>
        <Field label="Name" value={p.name} onChange={(e: any) => set('name', e.target.value)} />
        <Field label="Category" as="select" value={p.category} onChange={(e: any) => set('category', e.target.value)}>{cats.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</Field>
        <div className="md:col-span-2"><Field label="Short description" value={p.short} onChange={(e: any) => set('short', e.target.value)} /></div>
        <div className="md:col-span-2"><Field label="Full description" as="textarea" rows={3} value={p.description} onChange={(e: any) => set('description', e.target.value)} /></div>
        <div className="md:col-span-2"><p className="label">Images (stored locally in your browser)</p><div className="flex flex-wrap gap-3">{p.images.map((im, i) => <div key={i} className="relative h-20 w-20"><img src={im} alt={`Upload ${i + 1}`} className="h-full w-full object-cover rounded" /><button type="button" aria-label="Remove image" onClick={() => set('images', p.images.filter((_, j) => j !== i))} className="absolute -top-2 -right-2 bg-red-700 text-white rounded-full p-0.5"><X size={14} /></button></div>)}
          <label className="h-20 w-20 border-2 border-dashed border-line rounded flex flex-col items-center justify-center text-xs text-muted cursor-pointer hover:border-primary"><Upload size={18} />Upload<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { try { set('images', [...p.images, await fileToDataUrl(f)]) } catch { toast('Could not read that image', 'err') } } e.target.value = '' }} /></label>{p.images.length === 0 && <div className="h-20 w-20 rounded overflow-hidden"><ProductImage product={p} /></div>}</div><p className="text-xs text-muted mt-1">No upload → illustrative artwork is used.</p></div>
        <div className="md:col-span-2"><div className="flex items-center justify-between mb-2"><p className="label !mb-0">Weight variants, prices & stock</p><button type="button" className="btn btn-outline btn-sm" onClick={() => set('variants', [...p.variants, { id: uid('v'), label: '', grams: 0, price: 0, stock: 0, reserved: 0 }])}>+ Variant</button></div>
          <div className="space-y-2">{p.variants.map((v, i) => <div key={v.id} className="grid grid-cols-[1.2fr_1fr_1fr_1fr_auto] gap-2 items-end">
            {([['Label', 'label', 'text'], ['Price ₹', 'price', 'number'], ['MRP ₹', 'mrp', 'number'], ['Stock', 'stock', 'number']] as const).map(([l, k, t]) => <div key={k}><label className="text-[11px] text-muted">{l}</label><input className="input !min-h-[38px]" type={t} min={0} value={(v as any)[k] ?? ''} onChange={(e) => setV(i, { [k]: t === 'number' ? (e.target.value === '' ? undefined : +e.target.value) : e.target.value } as any)} /></div>)}
            <button type="button" aria-label="Remove variant" className="p-2 text-red-700" disabled={p.variants.length === 1} onClick={() => set('variants', p.variants.filter((_, j) => j !== i))}><Trash2 size={16} /></button></div>)}</div>
          <p className="text-xs text-muted mt-1">Reserved units (open orders) cannot be reduced below via stock edits. Negative stock is blocked.</p></div>
        <div className="md:col-span-2 flex flex-wrap gap-5 text-sm">{([['visible', 'Visible on storefront'], ['featured', 'Featured'], ['bestseller', 'Best seller'], ['isNew', 'New arrival']] as const).map(([k, l]) => <label key={k} className="flex gap-2"><input type="checkbox" checked={p[k]} onChange={(e) => set(k, e.target.checked)} />{l}</label>)}</div>
        {err && <p className="err md:col-span-2" role="alert">{err}</p>}
        <div className="md:col-span-2 flex justify-end gap-2"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary">Save product</button></div>
      </form></Modal>
  )
}

function CategoryManager({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { categories, upsertCategory, removeCategory, products } = useProductStore(); const [name, setName] = useState(''); const [group, setGroup] = useState('other')
  return (
    <Modal open={open} onClose={onClose} title="Manage categories"><div className="p-5 space-y-4">
      <ul className="divide-y divide-line text-sm">{categories.map((c: Category) => { const n = products.filter((p) => p.category === c.slug).length; return <li key={c.id} className="py-2 flex items-center justify-between gap-2"><span>{c.name} <span className="text-muted">({n})</span></span><button className="text-red-700 text-xs disabled:opacity-40" disabled={n > 0} title={n ? 'Move or delete its products first' : ''} onClick={() => { removeCategory(c.id); toast('Category removed', 'info') }}>Remove</button></li> })}</ul>
      <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (name.trim().length < 2) return toast('Enter a category name', 'err'); const slug = slugify(name); if (categories.some((c) => c.slug === slug)) return toast('That category already exists', 'err'); upsertCategory({ id: uid('c'), slug, name: name.trim(), group, blurb: 'New category', color: '#4d7a2c' }); setName(''); toast('Category added') }}>
        <input className="input flex-1 min-w-[140px]" aria-label="New category name" placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} /><select aria-label="Group" className="input !w-auto" value={group} onChange={(e) => setGroup(e.target.value)}>{['seeds', 'nuts', 'herbal', 'combo', 'other'].map((g) => <option key={g}>{g}</option>)}</select><button className="btn btn-primary">Add</button></form></div></Modal>
  )
}
