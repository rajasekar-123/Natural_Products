import { create } from 'zustand'
import { withPersist } from './persist'
interface Guest { name: string; email: string; mobile: string }
interface S {
  customerId: string | null; isAdmin: boolean; guest: Guest | null
  setCustomer: (id: string | null) => void; setAdmin: (v: boolean) => void; setGuest: (g: Guest | null) => void; logout: () => void
}
export const useAuthStore = create<S>()(withPersist<S>('auth', (set) => ({
  customerId: null, isAdmin: false, guest: null,
  setCustomer: (customerId) => set({ customerId, guest: null }), setAdmin: (isAdmin) => set({ isAdmin }), setGuest: (guest) => set({ guest }),
  logout: () => set({ customerId: null, guest: null }),
})))
