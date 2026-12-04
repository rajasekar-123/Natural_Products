import { create } from 'zustand'
import { withPersist } from './persist'
interface S { ids: string[]; toggle: (id: string) => boolean; remove: (id: string) => void; clear: () => void }
export const useWishlistStore = create<S>()(withPersist<S>('wishlist', (set, get) => ({
  ids: [],
  toggle: (id) => { const has = get().ids.includes(id); set({ ids: has ? get().ids.filter((x) => x !== id) : [...get().ids, id] }); return !has },
  remove: (id) => set((s) => ({ ids: s.ids.filter((x) => x !== id) })), clear: () => set({ ids: [] }),
})))
