import { ReactNode, useEffect, useRef, useState, forwardRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Star, X, Minus, Plus, ChevronRight, Check, AlertCircle, Info, PackageOpen } from 'lucide-react'
import { cn } from '@/utils'
import { useToastStore, useTo } from '@/hooks'

export function Logo({ className = '', light = false }: { className?: string; light?: boolean }) {
  const [img, setImg] = useState(true)
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {img ? <img src="/logo.png" alt="Nayam Naturals logo" className="h-10 w-auto" onError={() => setImg(false)} /> : (
        <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden><circle cx="24" cy="24" r="23" fill="none" stroke="#C9A84C" strokeWidth="1.5" /><path d="M24 8c11 3 14 14 8 23-3 4-8 7-8 7s-5-3-8-7C10 22 13 11 24 8z" fill={light ? '#C9A84C' : 'rgb(var(--primary))'} /><path d="M24 15v21" stroke={light ? '#064E3B' : '#FAF7EF'} strokeWidth="2" strokeLinecap="round" /></svg>
      )}
      <span className="leading-tight text-left">
        <span className={cn('block font-head text-lg font-bold', light ? 'text-white' : 'text-primary')}>Nayam Naturals</span>
        <span className={cn('block text-[10px] tracking-[0.15em] uppercase whitespace-nowrap', light ? 'text-accent' : 'text-muted')}>Natural • Pure • Herbal</span>
      </span>
    </span>
  )
}

export const Stars = ({ value, count }: { value: number; count?: number }) => (
  <span className="inline-flex items-center gap-1 text-xs text-muted" aria-label={`Rated ${value} out of 5 (demo rating)`}>
    <Star size={14} className="fill-accent text-accent" aria-hidden /> <b className="text-ink">{value.toFixed(1)}</b>{count !== undefined && <span>({count})</span>}
  </span>
)

export function Modal({ open, onClose, title, children, wide = false, side }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean; side?: 'right' }) {
  const ref = useRef<HTMLDivElement>(null); const reduce = useReducedMotion()
  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden'
    setTimeout(() => ref.current?.querySelector<HTMLElement>('[data-autofocus],input,button')?.focus(), 50)
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus?.() }
  }, [open])
  return (
    <AnimatePresence>
      {open && (
        <div className={cn('fixed inset-0 z-[90]', !side && 'flex items-center justify-center p-3')} data-design-portal>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/50" onClick={onClose} />
          <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={title}
            initial={side ? { x: '100%' } : { opacity: 0, y: reduce ? 0 : 20 }} animate={side ? { x: 0 } : { opacity: 1, y: 0 }} exit={side ? { x: '100%' } : { opacity: 0, y: 10 }} transition={{ duration: 0.25 }}
            className={cn('bg-bg text-ink shadow-2xl overflow-y-auto', side ? 'absolute right-0 top-0 h-full w-full max-w-md' : cn('relative w-full max-h-[90vh] rounded-theme-lg', wide ? 'max-w-4xl' : 'max-w-lg'))}>
            <div className="flex items-center justify-between border-b border-line px-5 py-3 sticky top-0 bg-bg z-10">
              <h2 className="font-head text-lg">{title}</h2>
              <button onClick={onClose} aria-label="Close dialog" className="p-2 hover:bg-line/50 rounded-full"><X size={18} /></button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Confirm({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; confirmLabel?: string; danger?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="p-5"><p className="text-sm text-muted">{message}</p>
        <div className="mt-5 flex justify-end gap-2"><button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button data-autofocus className={cn('btn', danger ? 'bg-red-700 text-white hover:bg-red-800' : 'btn-primary')} onClick={() => { onConfirm(); onClose() }}>{confirmLabel}</button></div></div>
    </Modal>
  )
}

export function Toaster() {
  const { items, drop } = useToastStore()
  return (
    <div className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[120] flex flex-col gap-2 w-[92vw] max-w-sm" role="status" aria-live="polite">
      <AnimatePresence>{items.map((t) => (
        <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onClick={() => drop(t.id)}
          className={cn('flex items-start gap-2 rounded-lg px-4 py-3 text-sm text-white shadow-xl cursor-pointer', t.kind === 'err' ? 'bg-red-700' : t.kind === 'info' ? 'bg-slate-700' : 'bg-emerald-800')}>
          {t.kind === 'err' ? <AlertCircle size={18} /> : t.kind === 'info' ? <Info size={18} /> : <Check size={18} />}<span>{t.msg}</span></motion.div>))}</AnimatePresence>
    </div>
  )
}

export const Qty = ({ value, onChange, max = 99, min = 1 }: { value: number; onChange: (n: number) => void; max?: number; min?: number }) => (
  <div className="inline-flex items-center border border-line rounded-theme bg-surface" role="group" aria-label="Quantity">
    <button className="p-2.5 disabled:opacity-40" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="Decrease quantity"><Minus size={14} /></button>
    <span className="w-8 text-center text-sm font-semibold" aria-live="polite">{value}</span>
    <button className="p-2.5 disabled:opacity-40" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Increase quantity"><Plus size={14} /></button>
  </div>
)

export function Crumbs({ items }: { items: { label: string; to?: string }[] }) {
  const to = useTo()
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ label: 'Home', to: '/' }, ...items].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label })) }
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-muted py-4">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ol className="flex flex-wrap items-center gap-1"><li><Link to={to('/')} className="hover:text-primary">Home</Link></li>
        {items.map((c, i) => <li key={i} className="flex items-center gap-1"><ChevronRight size={12} />{c.to ? <Link to={to(c.to)} className="hover:text-primary">{c.label}</Link> : <span className="text-ink" aria-current="page">{c.label}</span>}</li>)}</ol>
    </nav>
  )
}

export const Empty = ({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) => (
  <div className="text-center py-16 px-4"><div className="mx-auto mb-4 w-16 h-16 rounded-full bg-line/50 flex items-center justify-center text-primary">{icon ?? <PackageOpen size={28} />}</div>
    <h3 className="font-head text-xl">{title}</h3>{text && <p className="text-sm text-muted mt-1 max-w-sm mx-auto">{text}</p>}{action && <div className="mt-5">{action}</div>}</div>
)

export const Skel = ({ className = '' }: { className?: string }) => <div className={cn('skeleton', className)} aria-hidden />
export const GridSkeleton = ({ n = 8 }: { n?: number }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4" aria-busy>{Array.from({ length: n }).map((_, i) => <div key={i}><Skel className="aspect-square" /><Skel className="h-4 mt-3 w-3/4" /><Skel className="h-4 mt-2 w-1/3" /></div>)}</div>
)

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.6, delay }}>{children}</motion.div>
}

export const Field = forwardRef<HTMLInputElement, { label: string; error?: string; as?: 'input' | 'textarea' | 'select'; children?: ReactNode } & any>(function Field({ label, error, as = 'input', children, ...rest }, ref) {
  const id = rest.id ?? `f-${label.replace(/\W+/g, '-').toLowerCase()}`
  const Tag: any = as
  return (<div><label htmlFor={id} className="label">{label}</label><Tag id={id} ref={ref} className="input" aria-invalid={!!error} aria-describedby={error ? id + '-e' : undefined} {...rest}>{children}</Tag>{error && <p id={id + '-e'} className="err" role="alert">{error}</p>}</div>)
})

export const SectionTitle = ({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: string; sub?: string; center?: boolean }) => (
  <div className={cn('mb-8 md:mb-12', center && 'text-center')}>
    {eyebrow && <p className="text-xs font-semibold tracking-[0.25em] uppercase text-accent mb-2">{eyebrow}</p>}
    <h2 className="font-head text-3xl md:text-4xl text-ink">{title}</h2>
    {sub && <p className="mt-3 text-muted max-w-2xl mx-auto">{sub}</p>}
  </div>
)
export const DemoTag = ({ children = 'Demo content' }: { children?: ReactNode }) => <span className="badge bg-accent/20 text-ink border border-accent/40">{children}</span>
