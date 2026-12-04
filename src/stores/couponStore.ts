import { create } from 'zustand'
import data from '@/data/coupons.json'
import type { Coupon } from '@/types'
import { withPersist } from './persist'
interface S { coupons: Coupon[]; upsert: (c: Coupon, oldCode?: string) => void; remove: (code: string) => void; toggle: (code: string) => void }
export const useCouponStore = create<S>()(withPersist<S>('coupons', (set) => ({
  coupons: data as Coupon[],
  upsert: (c, old) => set((s) => { const k = old ?? c.code; const has = s.coupons.some((x) => x.code === k); return { coupons: has ? s.coupons.map((x) => (x.code === k ? c : x)) : [...s.coupons, c] } }),
  remove: (code) => set((s) => ({ coupons: s.coupons.filter((c) => c.code !== code) })),
  toggle: (code) => set((s) => ({ coupons: s.coupons.map((c) => (c.code === code ? { ...c, active: !c.active } : c)) })),
})))
