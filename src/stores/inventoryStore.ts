import { create } from 'zustand'
import type { StockEvent } from '@/types'
import { withPersist } from './persist'
interface S { history: StockEvent[]; log: (e: StockEvent) => void }
export const useInventoryStore = create<S>()(withPersist<S>('inventory', (set) => ({
  history: [], log: (e) => set((s) => ({ history: [e, ...s.history].slice(0, 300) })),
})))
