import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, MessageCircle } from 'lucide-react'
import { Crumbs, Empty } from '@/components/common/ui'
import { previewWhatsApp } from '@/components/common/WhatsApp'
import { CartLines, CouponBox, Summary, useCartTotals, Recommendations, waOrderText } from '@/components/cart/Cart'
import { useCartStore } from '@/stores/cartStore'
import { useTo, useSeo } from '@/hooks'

export default function CartPage() {
  const t = useCartTotals(); const to = useTo(); const nav = useNavigate(); const clear = useCartStore((s) => s.clear)
  useSeo('Your cart')
  return (
    <div className="container-x pb-12">
      <Crumbs items={[{ label: 'Cart' }]} /><h1 className="text-3xl md:text-4xl mb-6">Shopping cart</h1>
      {t.lines.length === 0 ? <Empty icon={<ShoppingBag size={28} />} title="Your cart is empty" text="Add something wholesome to get started." action={<Link to={to('/shop')} className="btn btn-primary">Continue shopping</Link>} /> : (
        <div className="grid lg:grid-cols-[1fr_380px] gap-10">
          <div><CartLines t={t} /><div className="flex flex-wrap gap-3 mt-4"><Link to={to('/shop')} className="btn btn-outline">Continue shopping</Link><button className="btn btn-ghost" onClick={clear}>Clear cart</button></div></div>
          <aside className="card p-5 h-fit space-y-4 lg:sticky lg:top-32"><h2 className="text-xl">Order summary</h2><CouponBox t={t} /><Summary t={t} />
            <button className="btn btn-primary w-full" onClick={() => nav(to('/checkout'))}>Proceed to checkout</button>
            <button className="btn w-full bg-[#25D366] text-white" onClick={() => previewWhatsApp(waOrderText(t))}><MessageCircle size={16} /> Order via WhatsApp</button></aside>
        </div>)}
      <section className="mt-16"><h2 className="text-2xl mb-6">You may also like</h2><Recommendations /></section>
    </div>
  )
}
