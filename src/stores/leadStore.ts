import { create } from 'zustand'
import { withPersist } from './persist'
export interface Enquiry { id: string; name: string; email: string; message: string; kind: string; at: string }
interface S { subscribers: { email: string; at: string }[]; enquiries: Enquiry[]; subscribe: (email: string) => void; addEnquiry: (e: Enquiry) => void }
export const useLeadStore = create<S>()(withPersist<S>('leads', (set) => ({
  subscribers: [], enquiries: [],
  subscribe: (email) => set((s) => ({ subscribers: s.subscribers.some((x) => x.email === email) ? s.subscribers : [{ email, at: new Date().toISOString() }, ...s.subscribers] })),
  addEnquiry: (e) => set((s) => ({ enquiries: [e, ...s.enquiries] })),
})))
