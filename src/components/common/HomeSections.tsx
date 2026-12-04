import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Leaf, PackageCheck, MessageCircle, Truck, Sprout, ArrowRight, Quote } from 'lucide-react'
import { Reveal, SectionTitle, DemoTag } from './ui'
import { ProductImage } from './ProductImage'
import { ProductCard } from '@/components/products/ProductCard'
import { NewsletterForm } from '@/components/forms/Forms'
import { previewWhatsApp } from './WhatsApp'
import { useDesign, useTo } from '@/hooks'
import { useProductStore } from '@/stores/productStore'
import { useContentStore } from '@/stores/contentStore'
import { WA_TEMPLATES, fmtDate, cn } from '@/utils'
import type { Product } from '@/types'

export function ProductRail({ eyebrow, title, sub, products, link }: { eyebrow?: string; title: string; sub?: string; products: Product[]; link?: string }) {
  const to = useTo()
  return (
    <section className="container-x py-12 md:py-16"><Reveal>
      <SectionTitle eyebrow={eyebrow} title={title} sub={sub} />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6">{products.slice(0, 4).map((p) => <ProductCard key={p.id} p={p} />)}</div>
      {link && <div className="text-center mt-10"><Link to={to(link)} className="btn btn-outline">View all <ArrowRight size={16} /></Link></div>}
    </Reveal></section>
  )
}

export function Lifestyle() {
  const to = useTo(); const design = useDesign()
  const tags = [['vegan', 'Vegan'], ['gluten-free', 'Gluten-free'], ['high-protein', 'High protein'], ['no-added-sugar', 'No added sugar'], ['traditional', 'Traditional herbal']]
  return (
    <section className="container-x py-12"><SectionTitle eyebrow="Your way of eating" title="Shop by preference" sub="Browse by dietary preference. Labels are demo tags pending client verification." />
      <div className="flex flex-wrap justify-center gap-3">{tags.map(([t, l]) => <Link key={t} to={to(`/shop?tag=${t}`)} className={cn('px-5 py-3 text-sm font-semibold border transition', design === 'royal' ? 'border-accent text-primary hover:bg-primary hover:text-onprimary uppercase tracking-widest text-xs' : 'rounded-full bg-surface border-line hover:bg-primary hover:text-onprimary shadow-sm')}>{l}</Link>)}</div></section>
  )
}

export function Ingredients() {
  const to = useTo(); const ps = useProductStore((s) => s.products)
  const picks = ['chia-seeds', 'pumpkin-seeds', 'moringa-powder', 'almonds'].map((s) => ps.find((p) => p.slug === s)).filter(Boolean) as Product[]
  const notes: Record<string, string> = { 'chia-seeds': 'Tiny seeds that swell in liquid — great for puddings.', 'pumpkin-seeds': 'Crisp, mild and perfect for toasting.', 'moringa-powder': 'A traditional green powder from drumstick leaves.', almonds: 'Everyday crunch for snacks and sweets.' }
  return (
    <section className="container-x py-12 md:py-16"><SectionTitle eyebrow="From the pantry" title="Ingredient highlights" sub="Single-ingredient products with simple, honest labels." />
      <div className="grid md:grid-cols-4 gap-5">{picks.map((p, i) => <Reveal key={p.id} delay={i * 0.08}><Link to={to(`/product/${p.slug}`)} className="block group card overflow-hidden"><div className="aspect-[4/3] overflow-hidden"><div className="h-full group-hover:scale-105 transition duration-700"><ProductImage product={p} view={2} /></div></div><div className="p-4"><h3 className="font-head text-lg">{p.name}</h3><p className="text-sm text-muted mt-1">{notes[p.slug]}</p></div></Link></Reveal>)}</div></section>
  )
}

export function WhyChoose() {
  const items = [[Leaf, 'Simple ingredients', 'Single-ingredient seeds, nuts and powders with clear labels.'], [PackageCheck, 'Small-batch packing', 'Packed in smaller batches for freshness (demo statement).'], [Truck, 'Free TN shipping on combo', 'The 5 Seeds Combo ships free across Tamil Nadu.'], [MessageCircle, 'Friendly WhatsApp help', 'Chat with us on +91 90259 02235 before you order.']] as const
  return (
    <section className="bg-primary/5 py-14 md:py-20"><div className="container-x"><SectionTitle eyebrow="Why Nayam Naturals" title="Good food, simply done" />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">{items.map(([I, t, d], i) => <Reveal key={t} delay={i * 0.07}><div className="text-center px-3"><div className="mx-auto h-14 w-14 rounded-full bg-primary text-onprimary flex items-center justify-center mb-4"><I size={24} /></div><h3 className="font-head text-lg">{t}</h3><p className="text-sm text-muted mt-1">{d}</p></div></Reveal>)}</div></div></section>
  )
}

export function BrandStory() {
  const story = useContentStore((s) => s.content.home.story); const to = useTo(); const design = useDesign()
  return (
    <section className="container-x py-14 md:py-20"><div className="grid md:grid-cols-2 gap-10 items-center">
      <Reveal><div className={cn('aspect-[4/3] bg-primary relative overflow-hidden flex items-center justify-center', design === 'royal' ? 'gold-border' : 'rounded-theme-lg')}><Sprout size={120} className="text-accent/80" /><p className="absolute bottom-4 left-0 right-0 text-center text-onprimary/80 text-xs tracking-[0.3em] uppercase">Natural • Pure • Herbal</p></div></Reveal>
      <Reveal delay={0.1}><p className="text-xs font-semibold tracking-[0.25em] uppercase text-accent">Our story</p><h2 className="font-head text-3xl md:text-4xl mt-2">Rooted in everyday Tamil kitchens</h2><p className="mt-4 text-muted leading-relaxed">{story}</p><Link to={to('/about')} className="btn btn-primary mt-6">Read our story</Link></Reveal></div></section>
  )
}

export function Testimonials() {
  const ts = useContentStore((s) => s.content.testimonials)
  return (
    <section className="container-x py-12 md:py-16"><SectionTitle eyebrow="Kind words" title="What customers say" /><div className="text-center -mt-6 mb-8"><DemoTag>Demo testimonials — not real customers</DemoTag></div>
      <div className="grid md:grid-cols-3 gap-5">{ts.map((t) => <Reveal key={t.id}><figure className="card p-6 h-full"><Quote className="text-accent" size={24} /><blockquote className="mt-3 text-sm leading-relaxed">{t.text}</blockquote><figcaption className="mt-4 text-sm font-semibold">{t.name}<span className="font-normal text-muted"> · {t.place}</span></figcaption></figure></Reveal>)}</div></section>
  )
}

export function BlogTeasers() {
  const blogs = useContentStore((s) => s.blogs).slice(0, 3); const to = useTo()
  return (
    <section className="container-x py-12 md:py-16"><SectionTitle eyebrow="Journal" title="Recipes & nutrition" />
      <div className="grid md:grid-cols-3 gap-6">{blogs.map((b) => <Reveal key={b.id}><Link to={to(`/blog/${b.slug}`)} className="group block"><div className="aspect-[16/10] flex items-end p-4 rounded-theme overflow-hidden" style={{ background: `linear-gradient(135deg, ${b.color}, ${b.color}cc)` }}><span className="badge bg-accent text-ink">{b.category}</span></div><p className="text-xs text-muted mt-3">{fmtDate(b.date)}</p><h3 className="font-head text-xl mt-1 group-hover:text-primary">{b.title}</h3><p className="text-sm text-muted mt-1">{b.excerpt}</p></Link></Reveal>)}</div></section>
  )
}

export function FaqList({ items }: { items: { id?: string; q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return <div className="divide-y divide-line border-y border-line">{items.map((f, i) => (
    <div key={i}><h3><button className="w-full flex justify-between items-center py-4 text-left font-semibold !font-body" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{f.q}<ChevronDown size={18} className={cn('transition shrink-0', open === i && 'rotate-180')} /></button></h3>
      {open === i && <p className="pb-4 text-sm text-muted">{f.a}</p>}</div>))}</div>
}
export function HomeFaq() {
  const faqs = useContentStore((s) => s.content.faqs); const to = useTo()
  return <section className="container-x py-12 md:py-16 max-w-3xl"><SectionTitle eyebrow="Help" title="Frequently asked questions" /><FaqList items={faqs.slice(0, 5)} /><div className="text-center mt-6"><Link className="text-primary font-semibold text-sm" to={to('/faq')}>See all FAQs →</Link></div></section>
}

export function NewsletterBlock() {
  return <section className="container-x py-12"><div className="bg-primary text-onprimary rounded-theme-lg p-8 md:p-12 grid md:grid-cols-2 gap-6 items-center"><div><h2 className="font-head text-3xl">Join the Nayam family</h2><p className="mt-2 opacity-80 text-sm">New arrivals, recipes and offers. Demo form — nothing is actually sent.</p></div><div className="text-ink"><NewsletterForm dark /></div></div></section>
}

export function WhatsAppAssist() {
  return (
    <section className="container-x py-10"><div className="card p-6 md:p-8 flex flex-col md:flex-row items-center gap-5 justify-between"><div className="flex items-center gap-4"><div className="h-14 w-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0"><MessageCircle size={28} /></div><div><h2 className="font-head text-2xl">Shop with WhatsApp assistance</h2><p className="text-sm text-muted">Ask about products, availability or bulk orders on +91 90259 02235.</p></div></div>
      <div className="flex flex-wrap gap-2"><button className="btn btn-primary" onClick={() => previewWhatsApp(WA_TEMPLATES.general)}>General enquiry</button><button className="btn btn-outline" onClick={() => previewWhatsApp(WA_TEMPLATES.bulk)}>Bulk orders</button></div></div></section>
  )
}
