import { useProductStore } from '@/stores/productStore'
import { useInventoryStore } from '@/stores/inventoryStore'
import type { OrderItem } from '@/types'
import { uid } from '@/utils'

type Mode = 'reserve' | 'release' | 'commit'
/** Applies reservation changes for order items. reserve: place; release: cancel; commit: delivered (deduct physical stock). */
export function applyOrderStock(items: OrderItem[], mode: Mode, ref: string) {
  const ps = useProductStore.getState(); const log = useInventoryStore.getState().log
  items.forEach((it) => {
    ps.patchProduct(it.productId, (p) => ({
      ...p, variants: p.variants.map((v) => {
        if (v.id !== it.variantId) return v
        const nv = { ...v }
        if (mode === 'reserve') nv.reserved = v.reserved + it.qty
        if (mode === 'release') nv.reserved = Math.max(0, v.reserved - it.qty)
        if (mode === 'commit') { nv.reserved = Math.max(0, v.reserved - it.qty); nv.stock = Math.max(0, v.stock - it.qty) }
        log({ id: uid('ev'), productId: p.id, variantId: v.id, label: `${p.name} (${v.label})`, delta: mode === 'commit' ? -it.qty : 0, reason: `${mode} · ${ref}`, at: new Date().toISOString(), after: nv.stock })
        return nv
      }),
    }))
  })
}

/** Admin stock adjustment. Never allows negative inventory. */
export function adjustStock(productId: string, variantId: string, mode: 'add' | 'remove' | 'set', qty: number, reason: string): { ok: boolean; error?: string } {
  const ps = useProductStore.getState(); const p = ps.products.find((x) => x.id === productId); const v = p?.variants.find((x) => x.id === variantId)
  if (!p || !v) return { ok: false, error: 'Variant not found.' }
  if (!Number.isFinite(qty) || qty < 0) return { ok: false, error: 'Quantity must be zero or more.' }
  const next = mode === 'add' ? v.stock + qty : mode === 'remove' ? v.stock - qty : qty
  if (next < 0) return { ok: false, error: 'Stock cannot go below zero.' }
  if (next < v.reserved) return { ok: false, error: `Stock cannot be lower than reserved units (${v.reserved}).` }
  ps.patchProduct(productId, (pp) => ({ ...pp, variants: pp.variants.map((x) => (x.id === variantId ? { ...x, stock: next } : x)) }))
  useInventoryStore.getState().log({ id: uid('ev'), productId, variantId, label: `${p.name} (${v.label})`, delta: next - v.stock, reason: reason || `Manual ${mode}`, at: new Date().toISOString(), after: next })
  return { ok: true }
}
