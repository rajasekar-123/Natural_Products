import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X, SearchX } from 'lucide-react'
import { Crumbs, Empty, GridSkeleton, Modal } from '@/components/common/ui'
import { ProductCard } from '@/components/products/ProductCard'
import { useProductStore } from '@/stores/productStore'
import { queryProducts, defaultFilters, WEIGHTS, type Filters } from '@/services/mock/productService'
import { useSeo, useSimLoad, useDesign } from '@/hooks'
import { cn } from '@/utils'

const PER = 12
const SORTS = [['popularity', 'Popularity'], ['new', 'New arrivals'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['alpha', 'Alphabetical (A–Z)']]
const TITLES: Record<string, string> = { seeds: 'Seeds', nuts: 'Nuts & Dry Fruits', herbal: 'Herbal Products', combo: 'Combo Offers' }

export default function Shop() {
  const [sp, setSp] = useSearchParams(); const design = useDesign(); const products = useProductStore((s) => s.products); const cats = useProductStore((s) => s.categories)
  const [mobile, setMobile] = useState(false)
  const f: Filters = { ...defaultFilters, q: sp.get('q') ?? '', cat: sp.get('cat') ?? '', group: sp.get('group') ?? '', tag: sp.get('tag') ?? '', flag: sp.get('flag') ?? '', sort: sp.get('sort') ?? 'popularity',
    min: +(sp.get('min') ?? 0), max: +(sp.get('max') ?? 5000), weight: sp.get('weight') ?? '', avail: sp.get('avail') ?? '', rating: +(sp.get('rating') ?? 0) }
  const page = Math.max(1, +(sp.get('page') ?? 1))
  const set = (patch: Record<string, string | number | null>) => { const n = new URLSearchParams(sp); Object.entries(patch).forEach(([k, v]) => (v === null || v === '' || v === 0 && k !== 'min' ? n.delete(k) : n.set(k, String(v)))); if (!('page' in patch)) n.delete('page'); setSp(n) }
  const results = useMemo(() => queryProducts(products, f), [products, sp.toString()])
  const loading = useSimLoad(sp.toString(), 280)
  const pages = Math.max(1, Math.ceil(results.length / PER)); const shown = results.slice((page - 1) * PER, page * PER)
  const catName = cats.find((c) => c.slug === f.cat)?.name
  const title = f.q ? `Results for “${f.q}”` : catName ?? TITLES[f.group] ?? (f.flag ? { featured: 'Featured products', bestseller: 'Best sellers', new: 'New arrivals' }[f.flag] : f.tag ? `${f.tag.replace(/-/g, ' ')} products` : 'All products')
  useSeo(String(title), `Browse ${title} from Nayam Naturals.`)
  const active = [f.q, f.cat, f.group, f.tag, f.flag, f.weight, f.avail, f.rating, f.min > 0 || f.max < 5000].filter(Boolean).length
  const Panel = (
    <div className="space-y-6 text-sm">
      <div><h3 className="font-bold mb-2 !font-body">Category</h3><ul className="space-y-1">
        <li><button className={cn('hover:text-primary', !f.cat && 'font-bold text-primary')} onClick={() => set({ cat: null, group: null })}>All categories</button></li>
        {cats.map((c) => <li key={c.id}><button className={cn('hover:text-primary', f.cat === c.slug && 'font-bold text-primary')} onClick={() => set({ cat: c.slug, group: null })}>{c.name}</button></li>)}</ul></div>
      <div><h3 className="font-bold mb-2 !font-body">Price (from)</h3><div className="flex items-center gap-2"><input aria-label="Minimum price" type="number" min={0} className="input !min-h-[38px]" value={f.min || ''} placeholder="₹0" onChange={(e) => set({ min: +e.target.value || 0 })} /><span>–</span><input aria-label="Maximum price" type="number" min={0} className="input !min-h-[38px]" value={f.max >= 5000 ? '' : f.max} placeholder="₹5000" onChange={(e) => set({ max: +e.target.value || 5000 })} /></div></div>
      <div><h3 className="font-bold mb-2 !font-body">Weight</h3><div className="flex flex-wrap gap-2">{WEIGHTS.map((w) => <button key={w} aria-pressed={f.weight === w} onClick={() => set({ weight: f.weight === w ? null : w })} className={cn('px-3 py-1.5 border rounded-theme', f.weight === w ? 'bg-primary text-onprimary border-primary' : 'border-line')}>{w}</button>)}</div></div>
      <div><h3 className="font-bold mb-2 !font-body">Availability</h3>{[['', 'All'], ['in', 'In stock'], ['out', 'Out of stock']].map(([v, l]) => <label key={v} className="flex items-center gap-2 py-1"><input type="radio" name="avail" checked={f.avail === v} onChange={() => set({ avail: v || null })} />{l}</label>)}</div>
      <div><h3 className="font-bold mb-2 !font-body">Rating</h3>{[0, 4, 4.5].map((r) => <label key={r} className="flex items-center gap-2 py-1"><input type="radio" name="rating" checked={f.rating === r} onChange={() => set({ rating: r || null })} />{r ? `${r}★ & above` : 'Any'}</label>)}</div>
      <button className="btn btn-outline w-full" onClick={() => setSp(new URLSearchParams())} disabled={!active}>Clear all filters</button>
    </div>)
  return (
    <div className="container-x pb-12">
      <Crumbs items={[{ label: 'Shop', to: '/shop' }, ...(title !== 'All products' ? [{ label: String(title) }] : [])]} />
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6"><div><h1 className="text-3xl md:text-4xl capitalize">{title}</h1><p className="text-sm text-muted mt-1">{results.length} product{results.length !== 1 && 's'}</p></div>
        <div className="flex items-center gap-2"><button className="lg:hidden btn btn-outline btn-sm" onClick={() => setMobile(true)}><SlidersHorizontal size={15} /> Filters{active ? ` (${active})` : ''}</button>
          <label className="sr-only" htmlFor="sort">Sort by</label><select id="sort" className="input !w-auto" value={f.sort} onChange={(e) => set({ sort: e.target.value })}>{SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>
      {active > 0 && <div className="flex flex-wrap gap-2 mb-5">{[['q', f.q], ['cat', catName], ['group', TITLES[f.group]], ['tag', f.tag], ['flag', f.flag], ['weight', f.weight], ['avail', f.avail && (f.avail === 'in' ? 'In stock' : 'Out of stock')], ['rating', f.rating && `${f.rating}★+`]].filter(([, v]) => v).map(([k, v]) => <button key={k as string} onClick={() => set({ [k as string]: null })} className="badge bg-primary/10 text-primary !text-xs !px-3 !py-1.5 inline-flex items-center gap-1">{v as string} <X size={12} aria-label="remove filter" /></button>)}</div>}
      <div className="grid lg:grid-cols-[240px_1fr] gap-10">
        <aside className="hidden lg:block" aria-label="Filters">{Panel}</aside>
        <div>
          {loading ? <GridSkeleton n={6} /> : shown.length === 0 ? <Empty icon={<SearchX size={28} />} title="No products match your filters" text="Try removing a filter or searching for something else." action={<button className="btn btn-primary" onClick={() => setSp(new URLSearchParams())}>Clear filters</button>} /> : (
            <><div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-8 md:gap-x-6">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>
              {pages > 1 && <nav aria-label="Pagination" className="flex justify-center gap-1 mt-12">{Array.from({ length: pages }).map((_, i) => <button key={i} aria-current={page === i + 1 ? 'page' : undefined} onClick={() => { set({ page: i + 1 }); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className={cn('h-10 w-10 border rounded-theme', page === i + 1 ? 'bg-primary text-onprimary border-primary' : 'border-line hover:bg-line/50')}>{i + 1}</button>)}</nav>}</>)}
        </div>
      </div>
      <Modal open={mobile} onClose={() => setMobile(false)} title="Filters"><div className="p-5">{Panel}<button className="btn btn-primary w-full mt-4" onClick={() => setMobile(false)}>Show {results.length} results</button></div></Modal>
      <span hidden>{design}</span>
    </div>
  )
}
