import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'
import { Check, ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { ProductImage } from '@/components/common/ProductImage'
import { Reveal, SectionTitle } from '@/components/common/ui'
import { ProductRail, Lifestyle, Ingredients, WhyChoose, BrandStory, Testimonials, BlogTeasers, HomeFaq, NewsletterBlock, WhatsAppAssist } from '@/components/common/HomeSections'
import { addToCart } from '@/services/mock/cartService'
import { useProductStore } from '@/stores/productStore'
import { useTo, useSeo } from '@/hooks'
import { inr } from '@/utils'

const Botanical = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 200 400" className={className} fill="none" stroke="#C9A84C" strokeWidth="1.2" aria-hidden>
    <path d="M100 400C100 300 100 200 100 20" />{[60, 110, 160, 210, 260, 310].map((y, i) => <g key={y}><path d={`M100 ${y} C ${i % 2 ? 150 : 50} ${y - 30}, ${i % 2 ? 170 : 30} ${y - 70}, ${i % 2 ? 160 : 40} ${y - 90} C ${i % 2 ? 120 : 80} ${y - 70}, 105 ${y - 30}, 100 ${y}Z`} /></g>)}
  </svg>
)

export default function RoyalHome() {
  const to = useTo(); const ps = useProductStore((s) => s.products).filter((p) => p.visible); const cats = useProductStore((s) => s.categories)
  const combo = ps.find((p) => p.slug === '5-seeds-combo'); const ref = useRef(null); const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] }); const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 120]); const y2 = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -40])
  useSeo('Royal Naturals — Premium Seeds, Nuts & Herbal Products', 'Nature’s goodness, purely yours. Seeds, nuts and herbal essentials from Nayam Naturals.')
  return (
    <>
      <section ref={ref} className="relative bg-deep text-onprimary overflow-hidden">
        <motion.div style={{ y }} className="absolute inset-0 opacity-30 pointer-events-none"><Botanical className="absolute -left-10 top-0 h-full" /><Botanical className="absolute right-[38%] top-0 h-full scale-x-[-1]" /></motion.div>
        <div className="container-x relative grid lg:grid-cols-2 gap-10 items-center py-16 md:py-28 min-h-[78vh]">
          <div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="text-accent text-xs tracking-[0.4em] uppercase mb-5">Natural • Pure • Herbal</motion.p>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="font-head text-5xl md:text-7xl leading-[1.05]">Nature's Goodness. <span className="text-accent italic">Purely Yours.</span></motion.h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-6 max-w-lg text-lg opacity-85">Discover naturally delicious seeds, nuts and wholesome essentials for everyday living.</motion.p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-9 flex flex-wrap gap-4"><Link to={to('/shop')} className="btn btn-gold">Explore Products</Link><Link to={to('/shop?group=combo')} className="btn border border-accent text-accent hover:bg-accent hover:text-ink uppercase tracking-widest text-xs">Shop Combos</Link></motion.div>
          </div>
          <motion.div style={{ y: y2 }} className="relative mx-auto w-full max-w-md">
            <div className="gold-border aspect-square overflow-hidden bg-bg">{combo && <ProductImage product={combo} />}</div>
            <div className="absolute -bottom-5 -left-5 bg-accent text-ink px-5 py-3 shadow-xl"><p className="text-[10px] uppercase tracking-widest">Featured combo</p><p className="font-head text-2xl">{inr(529)}</p></div>
          </motion.div>
        </div>
      </section>

      <section className="container-x py-16 md:py-24"><SectionTitle eyebrow="Collections" title="Shop by category" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">{cats.map((c, i) => (
          <Reveal key={c.id} delay={(i % 4) * 0.06}><Link to={to(`/shop?cat=${c.slug}`)} className="group block relative aspect-[3/4] overflow-hidden gold-border" style={{ background: c.color }}>
            <Botanical className="absolute inset-0 h-full w-full opacity-25 group-hover:opacity-50 transition duration-700 group-hover:scale-110" />
            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/70 to-transparent text-white"><h3 className="font-head text-xl">{c.name}</h3><p className="text-xs opacity-80">{c.blurb}</p><span className="text-accent text-xs uppercase tracking-widest mt-2 inline-flex items-center gap-1 group-hover:gap-2 transition-all">Explore <ArrowRight size={12} /></span></div></Link></Reveal>))}</div></section>

      <ProductRail eyebrow="Curated" title="Featured products" products={ps.filter((p) => p.featured)} link="/shop?flag=featured" />

      {combo && (
        <section className="bg-primary text-onprimary py-16 md:py-24"><div className="container-x grid lg:grid-cols-2 gap-12 items-center">
          <Reveal><div className="gold-border aspect-square max-w-md mx-auto overflow-hidden bg-bg w-full"><ProductImage product={combo} view={1} /></div></Reveal>
          <Reveal delay={0.1}><p className="text-accent text-xs tracking-[0.3em] uppercase">Signature combo</p><h2 className="font-head text-4xl md:text-5xl mt-3">5 Seeds Combo <span className="text-accent italic">1.250 KG</span></h2>
            <ul className="mt-6 grid sm:grid-cols-2 gap-2 text-sm">{combo.comboItems?.map((c) => <li key={c} className="flex items-center gap-2"><Check size={16} className="text-accent" />{c}</li>)}</ul>
            <p className="mt-6 flex items-baseline gap-3"><span className="font-head text-5xl text-accent">{inr(529)}</span><span className="text-sm opacity-80">Free shipping across Tamil Nadu</span></p>
            <div className="mt-7 flex flex-wrap gap-3"><button className="btn btn-gold" onClick={() => addToCart(combo, combo.variants[0].id)}>Add to cart</button><Link to={to(`/product/${combo.slug}`)} className="btn border border-accent text-accent hover:bg-accent hover:text-ink">View details</Link></div></Reveal></div></section>)}

      <ProductRail eyebrow="Loved most" title="Best sellers" products={ps.filter((p) => p.bestseller)} link="/shop?flag=bestseller" />
      <ProductRail eyebrow="Just in" title="New arrivals" products={[...ps].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))} link="/shop?flag=new" />
      <Lifestyle /><Ingredients /><WhyChoose /><BrandStory /><Testimonials /><BlogTeasers /><HomeFaq /><NewsletterBlock /><WhatsAppAssist />
    </>
  )
}
