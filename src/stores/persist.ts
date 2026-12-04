import { persist, createJSONStorage } from 'zustand/middleware'
import type { StateCreator } from 'zustand'
export const KEY = 'nayam:v2:'
export const withPersist = <T,>(name: string, fn: StateCreator<T, [], []>, partial?: (s: T) => Partial<T>) =>
  persist(fn, { name: KEY + name, storage: createJSONStorage(() => localStorage), ...(partial ? { partialize: partial as any } : {}) }) as unknown as StateCreator<T, [], []>
export function resetDemoData() {
  Object.keys(localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => localStorage.removeItem(k))
  location.href = '/'
}
