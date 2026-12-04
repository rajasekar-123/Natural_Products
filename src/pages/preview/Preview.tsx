import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Monitor, Tablet, Smartphone, Check, ExternalLink, Columns2, ShieldCheck } from 'lucide-react'
import { Logo, Field, Modal, Toaster } from '@/components/common/ui'
import { useDesignStore } from '@/stores/designStore'
import { toast, useSeo } from '@/hooks'
import { cn, fmtDateTime, uid, sleep } from '@/utils'
import type { Design } from '@/types'

const DEVICES = { desktop: { w: 1280, h: 800, icon: Monitor, label: 'Desktop' }, tablet: { w: 820, h: 1000, icon: Tablet, label: 'Tablet' }, mobile: { w: 390, h: 800, icon: Smartphone, label: 'Mobile' } } as const
type Dev = keyof typeof DEVICES
const INFO: Record<Design, { name: string; tag: string; blurb: string; swatches: string[]; type: string; feel: string[] }> = {
  royal: { name: 'Design A — Royal Naturals', tag: 'Luxury Organic Experience', blurb: 'Editorial, cinematic and elegant. Dark emerald and gold, serif headlines, gold-framed product photography.', swatches: ['#064E3B', '#073B36', '#C9A84C', '#FAF7EF', '#1C2924'], type: 'Playfair Display + Inter', feel: ['Cinematic full-width hero', 'Gold hairline borders, square corners', 'Spacious, storytelling layouts', 'Dark green navigation & footer'] },
  organic: { name: 'Design B — Modern Organic', tag: 'Fresh D2C Experience', blurb: 'Bright, airy and fast. Sage and olive, rounded cards, bento categories and quick purchasing.', swatches: ['#78966B', '#445D35', '#F8F5EC', '#EDE4D3', '#252A24'], type: 'Manrope', feel: ['Asymmetric hero + bento categories', 'Rounded cards & soft shadows', 'Quick-add buttons on every card', 'Sticky mobile shopping bar'] },
}

function Frame({ design, dev, h = 520 }: { design: Design; dev: Dev; h?: number }) {
  const box = useRef<HTMLDivElement>(null); const [w, setW] = useState(400); const d = DEVICES[dev]
  useEffect(() => { const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); if (box.current) ro.observe(box.current); return () => ro.disconnect() }, [])
  const scale = Math.min(1, (dev === 'mobile' ? 220 : w) / d.w); const fw = d.w * scale
  return (
    <div ref={box} className="w-full flex justify-center overflow-hidden rounded-xl bg-neutral-200 p-3" style={{ height: h }}>
      <div className={cn('bg-white overflow-hidden shadow-2xl relative', dev === 'mobile' && 'rounded-[26px] border-[6px] border-neutral-800')} style={{ width: fw, height: '100%' }}>
        <iframe title={`${INFO[design].name} ${dev} preview`} src={`/${design}`} loading="lazy" style={{ width: d.w, height: (h - 24) / scale, transform: `scale(${scale})`, transformOrigin: 'top left', border: 0 }} />
      </div>
    </div>
  )
}

const fbS = z.object({ design: z.enum(['royal', 'organic', 'undecided']), name: z.string().min(2, 'Enter your name'), email: z.string().email('Enter a valid email'), message: z.string().min(10, 'Please write at least 10 characters') })
export default function Preview() {
  const { selected, select, feedback, addFeedback } = useDesignStore(); const [dev, setDev] = useState<Dev>('desktop'); const [cmp, setCmp] = useState(false)
  useSeo('Choose your design')
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<z.infer<typeof fbS>>({ resolver: zodResolver(fbS), defaultValues: { design: (selected ?? 'undecided') as any } })
  return (
    <div className="min-h-screen bg-[#F6F3EA] text-[#1C2924]" style={{ fontFamily: 'Inter, sans-serif' }}>
      <header className="border-b border-black/10 bg-white"><div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3"><Logo /><div className="flex items-center gap-2 text-xs"><ShieldCheck size={16} className="text-emerald-700" /> Phase 1 · Client approval prototype · no backend, all data is demo</div><Link to="/admin" className="text-sm underline">Admin demo</Link></div></header>
      <main className="max-w-7xl mx-auto px-4 py-10">
        <div className="max-w-2xl"><p className="text-xs tracking-[0.25em] uppercase text-[#8a6d1f] font-semibold">Nayam Naturals · Natural • Pure • Herbal</p><h1 className="text-4xl md:text-5xl mt-2 font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>Choose the look of your store</h1><p className="mt-3 text-neutral-600">Two complete storefronts share the same products, cart, checkout and admin. Preview each on desktop, tablet and mobile, explore the full site, then select your preference.</p></div>
        <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Preview device">{(Object.keys(DEVICES) as Dev[]).map((k) => { const I = DEVICES[k].icon; return <button key={k} aria-pressed={dev === k} onClick={() => setDev(k)} className={cn('inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm', dev === k ? 'bg-[#064E3B] text-white border-[#064E3B]' : 'bg-white border-black/15')}><I size={16} />{DEVICES[k].label}</button> })}
          <button onClick={() => setCmp(true)} className="ml-auto inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#064E3B] text-[#064E3B] text-sm bg-white"><Columns2 size={16} /> Compare designs</button></div>
        <div className="grid lg:grid-cols-2 gap-8 mt-6">{(['royal', 'organic'] as Design[]).map((k) => { const i = INFO[k]; const sel = selected === k
          return <section key={k} className={cn('bg-white rounded-2xl p-5 shadow-sm border-2', sel ? 'border-[#064E3B]' : 'border-transparent')} aria-labelledby={`h-${k}`}>
            <div className="flex items-start justify-between gap-3"><div><h2 id={`h-${k}`} className="text-2xl font-bold">{i.name}</h2><p className="text-sm text-neutral-500">{i.tag}</p></div>{sel && <span className="inline-flex items-center gap-1 text-xs bg-[#064E3B] text-white rounded-full px-3 py-1"><Check size={13} /> Selected</span>}</div>
            <div className="mt-4"><Frame design={k} dev={dev} /></div>
            <p className="mt-4 text-sm text-neutral-600">{i.blurb}</p><div className="flex gap-1.5 mt-3" aria-label="Colour palette">{i.swatches.map((c) => <span key={c} title={c} className="h-6 w-6 rounded-full border border-black/10" style={{ background: c }} />)}<span className="text-xs text-neutral-500 ml-2 self-center">{i.type}</span></div>
            <div className="mt-5 flex flex-wrap gap-2"><Link to={`/${k}`} className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#064E3B] text-white text-sm font-semibold"><ExternalLink size={15} /> Explore full website</Link>
              <button onClick={() => { select(k); toast(`${i.name} selected`) }} className={cn('px-5 py-3 rounded-lg text-sm font-semibold border', sel ? 'bg-[#C9A84C] border-[#C9A84C]' : 'border-[#064E3B] text-[#064E3B] hover:bg-[#064E3B]/5')}>{sel ? '✓ Preferred design' : 'Select this design'}</button></div></section> })}</div>

        <section className="mt-14 bg-white rounded-2xl p-6 md:p-8 grid lg:grid-cols-2 gap-10" id="feedback"><div><h2 className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif' }}>Client feedback</h2><p className="text-sm text-neutral-600 mt-2">Feedback is saved locally in this browser for the demo (no email is sent).</p>
          <form className="mt-5 space-y-4 [&_.input]:bg-white" noValidate onSubmit={handleSubmit(async (d) => { await sleep(500); addFeedback({ id: uid('fb'), ...d, at: new Date().toISOString() }); if (d.design !== 'undecided') select(d.design); reset({ design: d.design, name: '', email: '', message: '' }); toast('Feedback saved — thank you!') })}>
            <Field label="Preferred design" as="select" {...register('design')}><option value="undecided">Still deciding</option><option value="royal">Design A — Royal Naturals</option><option value="organic">Design B — Modern Organic</option></Field>
            <Field label="Your name" error={errors.name?.message} {...register('name')} /><Field label="Email" type="email" error={errors.email?.message} {...register('email')} /><Field label="Comments" as="textarea" rows={4} error={errors.message?.message} {...register('message')} /><button className="px-5 py-3 rounded-lg bg-[#064E3B] text-white text-sm font-semibold" disabled={isSubmitting}>{isSubmitting ? 'Saving…' : 'Submit feedback'}</button></form></div>
          <div><h3 className="font-semibold mb-3">Saved feedback ({feedback.length})</h3>{feedback.length === 0 ? <p className="text-sm text-neutral-500">No feedback yet.</p> : <ul className="space-y-3 max-h-80 overflow-auto">{feedback.map((f) => <li key={f.id} className="border border-black/10 rounded-lg p-3 text-sm"><div className="flex justify-between"><b>{f.name}</b><span className="text-xs text-neutral-500">{fmtDateTime(f.at)}</span></div><p className="text-xs text-[#8a6d1f]">Prefers: {f.design}</p><p className="mt-1 text-neutral-700">{f.message}</p></li>)}</ul>}</div></section>
        <p className="text-xs text-neutral-500 mt-8">All products, prices (except the 5 Seeds Combo at ₹529), reviews, testimonials, policies and inventory are illustrative demo content until verified by the client.</p>
      </main>
      <Modal open={cmp} onClose={() => setCmp(false)} title="Compare designs" wide>
        <div className="p-5 [&_*]:!text-inherit overflow-x-auto"><table className="w-full text-sm min-w-[560px]"><thead><tr className="text-left border-b border-black/10"><th className="py-2 w-1/5" /><th>Design A — Royal</th><th>Design B — Organic</th></tr></thead><tbody>
          {[['Personality', INFO.royal.tag, INFO.organic.tag], ['Typography', INFO.royal.type, INFO.organic.type], ['Corners', 'Square, gold hairlines', 'Soft, rounded'], ['Hero', 'Cinematic, parallax, centred story', 'Asymmetric with product collage'], ['Categories', 'Tall editorial tiles', 'Bento grid'], ['Product card', 'Hover reveal “Add to cart”', 'Always-visible quick add'], ['Mobile', 'Dark bottom bar', 'Rounded sticky shopping bar'], ['Best for', 'Premium gifting & brand story', 'Fast everyday ordering']].map(([a, b, c]) => <tr key={a} className="border-b border-black/5 align-top"><th className="py-2 pr-3 text-left font-semibold">{a}</th><td className="py-2 pr-3">{b}</td><td className="py-2">{c}</td></tr>)}</tbody></table></div>
      </Modal>
      <Toaster />
    </div>
  )
}
