import type { Product } from '@/types'
import { availableOf } from '@/stores/productStore'
import { sleep } from '@/utils'

export interface Filters { q: string; cat: string; group: string; min: number; max: number; weight: string; avail: string; rating: number; sort: string; tag: string; flag: string }
export const defaultFilters: Filters = { q: '', cat: '', group: '', min: 0, max: 5000, weight: '', avail: '', rating: 0, sort: 'popularity', tag: '', flag: '' }
export const WEIGHTS = ['100 g', '250 g', '500 g', '1 kg']
export const minPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price))
export const totalAvail = (p: Product) => p.variants.reduce((s, v) => s + availableOf(v), 0)

export function queryProducts(all: Product[], f: Filters): Product[] {
  const q = f.q.trim().toLowerCase()
  let r = all.filter((p) => p.visible)
  if (q) r = r.filter((p) => (p.name + ' ' + p.short + ' ' + p.tags.join(' ')).toLowerCase().includes(q))
  if (f.cat) r = r.filter((p) => p.category === f.cat)
  if (f.group) r = r.filter((p) => p.group === f.group)
  if (f.tag) r = r.filter((p) => p.tags.includes(f.tag))
  if (f.flag === 'featured') r = r.filter((p) => p.featured)
  if (f.flag === 'bestseller') r = r.filter((p) => p.bestseller)
  if (f.flag === 'new') r = r.filter((p) => p.isNew)
  r = r.filter((p) => minPrice(p) >= f.min && minPrice(p) <= f.max)
  if (f.weight) r = r.filter((p) => p.variants.some((v) => v.label === f.weight))
  if (f.avail === 'in') r = r.filter((p) => totalAvail(p) > 0)
  if (f.avail === 'out') r = r.filter((p) => totalAvail(p) === 0)
  if (f.rating) r = r.filter((p) => p.rating >= f.rating)
  const sorters: Record<string, (a: Product, b: Product) => number> = {
    'price-asc': (a, b) => minPrice(a) - minPrice(b), 'price-desc': (a, b) => minPrice(b) - minPrice(a),
    popularity: (a, b) => b.popularity - a.popularity, new: (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt), alpha: (a, b) => a.name.localeCompare(b.name),
  }
  return [...r].sort(sorters[f.sort] ?? sorters.popularity)
}
/** Simulated async lookup (shows skeletons). Swap for a real API call in Phase 2. */
export async function fetchProduct(all: Product[], slug: string) { await sleep(350); return all.find((p) => p.slug === slug) ?? null }
