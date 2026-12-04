import { create } from 'zustand'
import products from '@/data/products.json'
import categories from '@/data/categories.json'
import type { Product, Category } from '@/types'
import { withPersist } from './persist'
interface S {
  products: Product[]; categories: Category[]
  upsertProduct: (p: Product) => void; removeProduct: (id: string) => void
  patchProduct: (id: string, fn: (p: Product) => Product) => void
  upsertCategory: (c: Category) => void; removeCategory: (id: string) => void
}
export const useProductStore = create<S>()(withPersist<S>('catalogue', (set) => ({
  products: products as unknown as Product[], categories: categories as Category[],
  upsertProduct: (p) => set((s) => ({ products: s.products.some((x) => x.id === p.id) ? s.products.map((x) => (x.id === p.id ? p : x)) : [p, ...s.products] })),
  removeProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
  patchProduct: (id, fn) => set((s) => ({ products: s.products.map((p) => (p.id === id ? fn(p) : p)) })),
  upsertCategory: (c) => set((s) => ({ categories: s.categories.some((x) => x.id === c.id) ? s.categories.map((x) => (x.id === c.id ? c : x)) : [...s.categories, c] })),
  removeCategory: (id) => set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),
})))
export const availableOf = (v: { stock: number; reserved: number }) => Math.max(0, v.stock - v.reserved)
export const lowestPrice = (p: Product) => Math.min(...p.variants.map((v) => v.price))
