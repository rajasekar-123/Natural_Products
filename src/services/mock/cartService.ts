import { useCartStore } from '@/stores/cartStore'
import { availableOf } from '@/stores/productStore'
import type { Product } from '@/types'
import { toast } from '@/hooks'

/** Adds to cart while enforcing mock inventory. Returns true if added. */
export function addToCart(p: Product, variantId: string, qty = 1, openDrawer = true): boolean {
  const v = p.variants.find((x) => x.id === variantId)
  if (!v) { toast('Please choose a weight option.', 'err'); return false }
  const avail = availableOf(v)
  const inCart = useCartStore.getState().lines.find((l) => l.variantId === variantId)?.qty ?? 0
  if (avail <= 0) { toast(`${p.name} (${v.label}) is out of stock.`, 'err'); return false }
  if (inCart + qty > avail) { toast(`Only ${avail} available${inCart ? ` — you already have ${inCart} in your cart` : ''}.`, 'err'); return false }
  useCartStore.getState().add({ productId: p.id, variantId, qty })
  toast(`${p.name} added to cart`)
  if (openDrawer) useCartStore.getState().setDrawer(true)
  return true
}
export const firstAvailableVariant = (p: Product) => p.variants.find((v) => availableOf(v) > 0) ?? p.variants[0]
