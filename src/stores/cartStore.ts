import { create } from 'zustand'
import type { CartLine } from '@/types'
import { withPersist } from './persist'
interface S {
  lines: CartLine[]; coupon: string | null; drawer: boolean; recent: string[]
  add: (l: CartLine) => void; setQty: (variantId: string, qty: number) => void; remove: (variantId: string) => void
  clear: () => void; setCoupon: (c: string | null) => void; setDrawer: (b: boolean) => void; viewed: (id: string) => void
}
export const useCartStore = create<S>()(withPersist<S>('cart', (set) => ({
  lines: [], coupon: null, drawer: false, recent: [],
  add: (l) => set((s) => ({ lines: s.lines.some((x) => x.variantId === l.variantId) ? s.lines.map((x) => (x.variantId === l.variantId ? { ...x, qty: x.qty + l.qty } : x)) : [...s.lines, l] })),
  setQty: (variantId, qty) => set((s) => ({ lines: s.lines.map((x) => (x.variantId === variantId ? { ...x, qty } : x)) })),
  remove: (variantId) => set((s) => ({ lines: s.lines.filter((x) => x.variantId !== variantId) })),
  clear: () => set({ lines: [], coupon: null }), setCoupon: (coupon) => set({ coupon }), setDrawer: (drawer) => set({ drawer }),
  viewed: (id) => set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 8) })),
}), (s) => ({ lines: s.lines, coupon: s.coupon, recent: s.recent })))
