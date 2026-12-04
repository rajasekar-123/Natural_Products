import { create } from 'zustand'
import type { Design } from '@/types'
import { withPersist } from './persist'
export interface Feedback { id: string; design: Design | 'undecided'; name: string; email: string; message: string; at: string }
interface S { selected: Design | null; feedback: Feedback[]; select: (d: Design) => void; addFeedback: (f: Feedback) => void }
export const useDesignStore = create<S>()(withPersist<S>('design', (set) => ({
  selected: null, feedback: [],
  select: (selected) => set({ selected }),
  addFeedback: (f) => set((s) => ({ feedback: [f, ...s.feedback] })),
})))
