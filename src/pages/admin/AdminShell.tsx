import { useState, ReactNode } from 'react'
import { NavLink, Outlet, Navigate, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingCart, Warehouse, Users, Megaphone, FileText, Settings as Cog, LogOut, Menu, ExternalLink, X } from 'lucide-react'
import { Logo, Field, Toaster } from '@/components/common/ui'
import { useAuthStore } from '@/stores/authStore'
import { adminLogin, DEMO_ADMIN } from '@/services/mock/authService'
import { toast, useSeo } from '@/hooks'
import { cn } from '@/utils'

export const NAV = [['', 'Dashboard', LayoutDashboard], ['products', 'Products', Package], ['orders', 'Orders', ShoppingCart], ['inventory', 'Inventory', Warehouse], ['customers', 'Customers', Users], ['marketing', 'Marketing', Megaphone], ['content', 'Content', FileText], ['settings', 'Settings', Cog]] as const

export function AdminLogin() {
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const nav = useNavigate()
  useSeo('Admin login')
  const go = async (e: string, p: string) => { setBusy(true); setErr(''); try { await adminLogin(e, p); toast('Welcome, Demo Admin'); nav('/admin') } catch (x: any) { setErr(x.message) } finally { setBusy(false) } }
  return (
    <div data-design="admin" className="min-h-screen flex items-center justify-center p-4 bg-[#eef1ee]"><div className="w-full max-w-sm card p-7"><div className="flex justify-center"><Logo /></div><h1 className="text-2xl text-center mt-5 font-head">Admin portal</h1>
      <p className="text-xs text-center bg-accent/20 border border-accent/40 rounded p-2 mt-3">Demo admin · <code>{DEMO_ADMIN.email}</code> / <code>{DEMO_ADMIN.password}</code></p>
      <form className="mt-5 space-y-4" onSubmit={(e) => { e.preventDefault(); go(email, pw) }}><Field label="Email" type="email" value={email} onChange={(e: any) => setEmail(e.target.value)} /><Field label="Password" type="password" value={pw} onChange={(e: any) => setPw(e.target.value)} error={err} /><button className="btn btn-primary w-full" disabled={busy}>Sign in</button></form>
      <button className="btn btn-gold w-full mt-3" onClick={() => go(DEMO_ADMIN.email, DEMO_ADMIN.password)}>Demo admin login</button><Link to="/" className="block text-center text-sm mt-4 text-primary">← Back to design preview</Link></div><Toaster /></div>
  )
}

export default function AdminShell() {
  const isAdmin = useAuthStore((s) => s.isAdmin); const setAdmin = useAuthStore((s) => s.setAdmin); const [open, setOpen] = useState(false); const nav = useNavigate()
  if (!isAdmin) return <Navigate to="/admin/login" replace />
  const side = (
    <div className="h-full flex flex-col bg-[#0b3b30] text-white"><div className="p-5 border-b border-white/10"><Logo light /><p className="text-[10px] mt-2 text-accent tracking-widest uppercase">Admin · Demo</p></div>
      <nav aria-label="Admin" className="flex-1 p-3 space-y-1">{NAV.map(([p, l, I]) => <NavLink key={p} end={p === ''} to={`/admin${p ? '/' + p : ''}`} onClick={() => setOpen(false)} className={({ isActive }) => cn('flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm', isActive ? 'bg-white/15 font-semibold text-accent' : 'text-white/80 hover:bg-white/10')}><I size={18} />{l}</NavLink>)}</nav>
      <div className="p-3 border-t border-white/10 space-y-1 text-sm"><Link to="/royal" className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg"><ExternalLink size={16} /> View Royal store</Link><Link to="/organic" className="flex items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg"><ExternalLink size={16} /> View Organic store</Link><button className="flex w-full items-center gap-2 px-3 py-2 hover:bg-white/10 rounded-lg" onClick={() => { setAdmin(false); nav('/admin/login') }}><LogOut size={16} /> Logout</button></div></div>
  )
  return (
    <div data-design="admin" className="min-h-screen flex bg-[#f3f5f3]"><aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{side}</aside>
      {open && <div className="lg:hidden fixed inset-0 z-50 flex"><div className="w-64">{side}</div><button className="flex-1 bg-black/50" aria-label="Close menu" onClick={() => setOpen(false)}><X className="text-white m-3" /></button></div>}
      <div className="flex-1 min-w-0"><header className="lg:hidden flex items-center gap-3 p-3 bg-white border-b border-line"><button aria-label="Open menu" onClick={() => setOpen(true)}><Menu /></button><b>Nayam Admin</b></header>
        <main className="p-4 md:p-8 max-w-[1400px]"><Outlet /></main></div><Toaster /></div>
  )
}

export const PageHead = ({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) => <div className="flex flex-wrap items-end justify-between gap-3 mb-6"><div><h1 className="text-2xl md:text-3xl font-head">{title}</h1>{sub && <p className="text-sm text-muted mt-1">{sub}</p>}</div><div className="flex gap-2 flex-wrap">{children}</div></div>
export const Table = ({ head, children, empty }: { head: string[]; children: ReactNode; empty?: boolean }) => <div className="card overflow-x-auto"><table className="w-full text-sm min-w-[640px]"><thead><tr className="text-left text-xs uppercase tracking-wide text-muted border-b border-line">{head.map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead><tbody className="divide-y divide-line">{children}</tbody></table>{empty && <p className="text-center text-sm text-muted py-10">Nothing to show.</p>}</div>
export const Pill = ({ children, tone = 'gray' }: { children: ReactNode; tone?: 'green' | 'red' | 'amber' | 'gray' | 'blue' }) => <span className={cn('badge', { green: 'bg-emerald-100 text-emerald-800', red: 'bg-red-100 text-red-800', amber: 'bg-amber-100 text-amber-800', gray: 'bg-neutral-200 text-neutral-700', blue: 'bg-sky-100 text-sky-800' }[tone])}>{children}</span>
export const Tabs = ({ tabs, value, onChange }: { tabs: string[]; value: string; onChange: (t: string) => void }) => <div className="flex gap-1 border-b border-line mb-5 overflow-x-auto no-scrollbar" role="tablist">{tabs.map((t) => <button key={t} role="tab" aria-selected={value === t} onClick={() => onChange(t)} className={cn('px-4 py-2.5 text-sm whitespace-nowrap border-b-2 -mb-px', value === t ? 'border-primary text-primary font-bold' : 'border-transparent text-muted')}>{t}</button>)}</div>
