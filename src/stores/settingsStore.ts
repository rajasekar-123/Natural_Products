import { create } from 'zustand'
import data from '@/data/settings.json'
import type { Settings } from '@/types'
import { withPersist } from './persist'
interface S { settings: Settings; update: (p: Partial<Settings>) => void }
export const useSettingsStore = create<S>()(withPersist<S>('settings', (set) => ({
  settings: data as Settings,
  update: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
})))
