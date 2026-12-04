import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Zap } from 'lucide-react'
import { ProductImage } from '@/components/common/ProductImage'
import { Reveal, SectionTitle } from '@/components/common/ui'
import { ProductRail, Lifestyle, Ingredients, WhyChoose, BrandStory, Testimonials, BlogTeasers, HomeFaq, NewsletterBlock, WhatsAppAssist } from '@/components/common/HomeSections'
import { addToCart } from '@/services/mock/cartService'
import { useProductStore } from '@/stores/productStore'
import { useTo, useSeo } from '@/hooks'
import { inr, cn } from '@/utils'

export default function OrganicHome() {
  const to = useTo(); const ps = useProductStore((s) => s.products).filter((p) => p.visible); const cats = useProductStore((s) => s.categories)
  const combo = ps.find((p) => p.slug === '5-seeds-combo')!; const pick = (slug: string) => ps.find((p) => p.slug === slug) ?? ps[0]
  useSeo('Modern Organic — Good Food. Naturally.', 'Simple, wholesome ingredients for a healthier everyday routine. Seeds, nuts and herbal essentials.')
  const spans = ['col-span-2 row-span-2', '', '', 'col-span-2', '', '', 'col-span-2', '']
  return (
    <>
      <section className="container-x pt-6 md:pt-12 pb-10"><div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#EDE4D3] rounded-[32px] p-8 md:p-14 flex flex-col justify-center relative overflow-hidden">
          <span className="badge bg-primary text-onprimary self-start mb-5"><Zap size={11} className="inline" /> Free shipping on the 5 Seeds Combo in Tamil Nadu</span>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-5xl md:text-7xl leading-[0.98] text-ink">Good Food.<br /><span className="text-primary">Naturally.</span></motion.h1>
          <p className="mt-5 text-lg text-muted max-w-md">Simple, wholesome ingredients for a healthier everyday routine.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to={to('/shop')} className="btn btn-primary !rounded-full px-7">Shop Now</Link><Link to={to('/shop?group=combo')} className="btn btn-outline !rounded-full px-7">Discover Our Combos</Link></div>
          <div className="absolute -right-16 -bottom-16 h-64 w-64 rounded-full bg-accent/30 blur-2xl" aria-hidden />
        </div>
        <div className="lg:col-span-5 grid grid-cols-2 grid-rows-2 gap-4 min-h-[360px]">
          <div className="row-span-2 rounded-[28px] overflow-hidden bg-surface"><ProductImage product={combo} /></div>
          <div className="rounded-[28px] overflow-hidden"><ProductImage product={pick('pumpkin-seeds')} view={1} /></div>
          <div className="rounded-[28px] overflow-hidden"><ProductImage product={pick('almonds')} view={3} /></div>
        </div></div></section>

      <section className="container-x py-12"><SectionTitle center={false} eyebrow="Browse" title="Shop by category" />
        <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[150px] md:auto-rows-[170px] gap-3 md:gap-4">{cats.map((c, i) => (
          <Reveal key={c.id} className={cn(spans[i % spans.length], 'min-h-0')}><Link to={to(`/shop?cat=${c.slug}`)} className="group relative block h-full rounded-[24px] overflow-hidden p-5 text-white hover:-translate-y-1 transition-transform shadow-sm" style={{ background: c.color }}>
            <h3 className="text-lg md:text-xl leading-tight">{c.name}</h3><p className="text-xs opacity-80 mt-1">{c.blurb}</p>
            <div className="absolute -right-6 -bottom-6 h-28 w-28 rounded-full bg-white/15 group-hover:scale-125 transition duration-500" /><span className="absolute bottom-4 left-5 text-xs font-bold">Shop →</span></Link></Reveal>))}</div></section>

      <ProductRail title="Featured picks" products={ps.filter((p) => p.featured)} link="/shop?flag=featured" />

      <section className="container-x py-10"><div className="rounded-[32px] bg-primary text-onprimary grid md:grid-cols-2 overflow-hidden">
        <div className="p-8 md:p-14"><span className="badge bg-white/20">Best value combo</span><h2 className="text-4xl md:text-5xl mt-4">5 Seeds Combo</h2><p className="opacity-85 mt-2">1.250 KG · {inr(529)} · Free shipping across Tamil Nadu</p>
          <ul className="mt-5 space-y-1.5 text-sm">{combo.comboItems?.map((c) => <li key={c} className="flex gap-2"><Check size={16} />{c}</li>)}</ul>
          <div className="mt-7 flex gap-3 flex-wrap"><button className="btn !rounded-full bg-white text-primary" onClick={() => addToCart(combo, combo.variants[0].id)}>Add to cart — {inr(529)}</button><Link className="btn !rounded-full border border-white/50" to={to(`/product/${combo.slug}`)}>Details</Link></div></div>
        <div className="min-h-[280px]"><ProductImage product={combo} view={1} /></div></div></section>

      <ProductRail title="Best sellers" products={ps.filter((p) => p.bestseller)} link="/shop?flag=bestseller" />
      <ProductRail title="New arrivals" products={[...ps].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))} link="/shop?flag=new" />
      <Lifestyle /><Ingredients /><WhyChoose /><BrandStory /><Testimonials /><BlogTeasers /><HomeFaq /><NewsletterBlock /><WhatsAppAssist />
    </>
  )
}
