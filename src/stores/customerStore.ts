import { create } from 'zustand'
import data from '@/data/customers.json'
import type { Customer } from '@/types'
import { withPersist } from './persist'
interface S { customers: Customer[]; upsert: (c: Customer) => void }
export const useCustomerStore = create<S>()(withPersist<S>('customers', (set) => ({
  customers: data as Customer[],
  upsert: (c) => set((s) => ({ customers: s.customers.some((x) => x.id === c.id) ? s.customers.map((x) => (x.id === c.id ? c : x)) : [c, ...s.customers] })),
})))
