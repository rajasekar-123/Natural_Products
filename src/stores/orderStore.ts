import { create } from 'zustand'
import data from '@/data/orders.json'
import type { Order } from '@/types'
import { withPersist } from './persist'
interface S { orders: Order[]; upsert: (o: Order) => void; patch: (id: string, fn: (o: Order) => Order) => void }
export const useOrderStore = create<S>()(withPersist<S>('orders', (set) => ({
  orders: data as unknown as Order[],
  upsert: (o) => set((s) => ({ orders: s.orders.some((x) => x.id === o.id) ? s.orders.map((x) => (x.id === o.id ? o : x)) : [o, ...s.orders] })),
  patch: (id, fn) => set((s) => ({ orders: s.orders.map((o) => (o.id === id ? fn(o) : o)) })),
})))
