import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { create } from 'zustand'
import type { Design, Customer } from '@/types'
import { useAuthStore } from '@/stores/authStore'
import { useCustomerStore } from '@/stores/customerStore'

export const useDesign = (): Design => { const { design } = useParams(); return design === 'organic' ? 'organic' : 'royal' }
/** Build links that stay inside the current design: const to = useTo(); to('/shop') */
export const useTo = () => { const d = useDesign(); return (p: string) => `/${d}${p === '/' ? '' : p}` }
export function useCustomer(): Customer | null {
  const id = useAuthStore((s) => s.customerId); const cs = useCustomerStore((s) => s.customers)
  return cs.find((c) => c.id === id) ?? null
}
export function useGo() { const n = useNavigate(); const to = useTo(); return (p: string) => n(to(p)) }

interface T { id: number; msg: string; kind: 'ok' | 'err' | 'info' }
export const useToastStore = create<{ items: T[]; push: (msg: string, kind?: T['kind']) => void; drop: (id: number) => void }>((set) => ({
  items: [], push: (msg, kind = 'ok') => { const id = Date.now() + Math.random(); set((s) => ({ items: [...s.items, { id, msg, kind }] })); setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), 3200) },
  drop: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}))
export const toast = (m: string, k: T['kind'] = 'ok') => useToastStore.getState().push(m, k)

/** Page title + meta description + canonical-ish robots (prototype stays noindex). */
export function useSeo(title: string, description = 'Nayam Naturals — Natural • Pure • Herbal seeds, nuts and herbal products.', jsonLd?: object) {
  useEffect(() => {
    document.title = `${title} | Nayam Naturals`
    const set = (sel: string, attr: string, key: string, val: string) => { let el = document.head.querySelector(sel) as HTMLMetaElement | null; if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) } el.content = val }
    set('meta[name="description"]', 'name', 'description', description)
    set('meta[property="og:title"]', 'property', 'og:title', title)
    set('meta[property="og:description"]', 'property', 'og:description', description)
    set('meta[name="robots"]', 'name', 'robots', 'noindex, nofollow')
    let s: HTMLScriptElement | null = null
    if (jsonLd) { s = document.createElement('script'); s.type = 'application/ld+json'; s.text = JSON.stringify(jsonLd); document.head.appendChild(s) }
    return () => { s?.remove() }
  }, [title, description, JSON.stringify(jsonLd)])
}
/** Simulates a short loading state so skeletons are visible. */
export function useSimLoad(key: unknown, ms = 450) {
  const [l, setL] = useState(true)
  useEffect(() => { setL(true); const t = setTimeout(() => setL(false), ms); return () => clearTimeout(t) }, [JSON.stringify(key)])
  return l
}
export function useDebounced<T>(v: T, ms = 200) { const [d, setD] = useState(v); useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t) }, [v, ms]); return d }
