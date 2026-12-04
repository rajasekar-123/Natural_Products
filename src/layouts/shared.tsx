import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Heart, ShoppingBag, User, Menu, Search, Home, LayoutGrid } from 'lucide-react'
import { useTo, useCustomer, useDesign } from '@/hooks'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useProductStore } from '@/stores/productStore'
import { useContentStore } from '@/stores/contentStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useCartCount } from '@/components/cart/Cart'
import { Modal, Logo } from '@/components/common/ui'
import { ProductImage } from '@/components/common/ProductImage'
import { SearchOverlay } from '@/components/common/Search'
import { cn, inr } from '@/utils'

export const NAV = [
  { label: 'Home', to: '/' }, { label: 'Shop', to: '/shop', mega: true }, { label: 'Seeds', to: '/shop?group=seeds' },
  { label: 'Nuts & Dry Fruits', to: '/shop?group=nuts' }, { label: 'Herbal Products', to: '/shop?group=herbal' }, { label: 'Combo Offers', to: '/shop?group=combo' },
  { label: 'About Us', to: '/about' }, { label: 'Blog', to: '/blog' }, { label: 'Contact', to: '/contact' },
]

export function AnnouncementBar({ className = '' }: { className?: string }) {
  const msgs = useContentStore((s) => s.content.announcements); const on = useSettingsStore((s) => s.settings.preferences.announcement); const [i, setI] = useState(0)
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % Math.max(1, msgs.length)), 4000); return () => clearInterval(t) }, [msgs.length])
  if (!on || !msgs.length) return null
  return <div className={cn('text-center text-xs py-2 px-3', className)} role="region" aria-label="Announcements"><span key={i} aria-live="polite">{msgs[i % msgs.length]}</span></div>
}

export function NavItems({ className = '', itemClass = '' }: { className?: string; itemClass?: string }) {
  const to = useTo(); const loc = useLocation(); const [mega, setMega] = useState(false)
  const cats = useProductStore((s) => s.categories); const combo = useProductStore((s) => s.products.find((p) => p.slug === '5-seeds-combo'))
  useEffect(() => setMega(false), [loc.pathname, loc.search])
  const isActive = (p: string) => { const [path, qs] = p.split('?'); const full = to(path); return qs ? loc.pathname === full && loc.search === '?' + qs : p === '/' ? loc.pathname === to('/') : loc.pathname.startsWith(full) && !loc.search }
  return (
    <nav aria-label="Main" className={className}>
      <ul className="flex items-center gap-1 xl:gap-3">
        {NAV.map((n) => (
          <li key={n.label} className="relative" onMouseEnter={() => n.mega && setMega(true)} onMouseLeave={() => n.mega && setMega(false)}>
            <Link to={to(n.to)} className={cn('px-2 py-2 text-[13px] whitespace-nowrap inline-flex items-center gap-1 transition-colors', itemClass, isActive(n.to) && 'is-active')} aria-current={isActive(n.to) ? 'page' : undefined}
              aria-haspopup={n.mega ? 'true' : undefined} aria-expanded={n.mega ? mega : undefined} onFocus={() => n.mega && setMega(true)}>
              {n.label}{n.mega && <span aria-hidden className="text-[10px]">▾</span>}
            </Link>
            {n.mega && mega && (
              <div className="absolute left-0 top-full pt-2 z-50 w-[640px]" onMouseLeave={() => setMega(false)}>
                <div className="card shadow-2xl p-5 grid grid-cols-5 gap-5 text-ink">
                  <div className="col-span-3"><p className="text-[11px] font-bold uppercase tracking-widest text-accent mb-2">Shop by category</p>
                    <ul className="grid grid-cols-2 gap-x-4">{cats.map((c) => <li key={c.id}><Link onClick={() => setMega(false)} to={to(`/shop?cat=${c.slug}`)} className="block py-1.5 text-sm hover:text-primary hover:underline">{c.name}</Link></li>)}</ul>
                    <Link onClick={() => setMega(false)} to={to('/shop')} className="inline-block mt-3 text-sm font-semibold text-primary">View all products →</Link></div>
                  {combo && <Link onClick={() => setMega(false)} to={to(`/product/${combo.slug}`)} className="col-span-2 block group"><div className="aspect-square overflow-hidden rounded-theme"><ProductImage product={combo} view={1} /></div><p className="text-sm font-semibold mt-2 group-hover:text-primary">{combo.name}</p><p className="text-xs text-muted">{inr(combo.variants[0].price)} · Free shipping in TN</p></Link>}
                </div>
              </div>)}
          </li>))}
      </ul>
    </nav>
  )
}

export function HeaderIcons({ onSearch, iconClass = '' }: { onSearch?: () => void; iconClass?: string }) {
  const to = useTo(); const count = useCartCount(); const wish = useWishlistStore((s) => s.ids.length); const setDrawer = useCartStore((s) => s.setDrawer); const cust = useCustomer()
  const b = (n: number) => n > 0 && <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-accent text-ink text-[10px] font-bold flex items-center justify-center px-1">{n}</span>
  const c = cn('relative p-2.5 rounded-full hover:bg-white/10 transition', iconClass)
  return (
    <div className="flex items-center">
      {onSearch && <button className={c} onClick={onSearch} aria-label="Open search"><Search size={20} /></button>}
      <Link className={c} to={to(cust ? '/account' : '/login')} aria-label={cust ? 'My account' : 'Sign in'}><User size={20} /></Link>
      <Link className={c} to={to('/wishlist')} aria-label={`Wishlist, ${wish} items`}><Heart size={20} />{b(wish)}</Link>
      <button className={c} onClick={() => setDrawer(true)} aria-label={`Open cart, ${count} items`}><ShoppingBag size={20} />{b(count)}</button>
    </div>
  )
}

export function MobileMenuButton({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false); const to = useTo(); const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname, loc.search])
  return (
    <>
      <button className={cn('lg:hidden p-2.5', className)} aria-label="Open menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
      <Modal open={open} onClose={() => setOpen(false)} title="Menu" side="right">
        <nav aria-label="Mobile" className="p-3"><ul>{NAV.map((n) => <li key={n.label}><Link to={to(n.to)} className="block px-3 py-3 border-b border-line/60 font-medium">{n.label}</Link></li>)}
          <li><Link to={to('/track')} className="block px-3 py-3 border-b border-line/60 font-medium">Track Order</Link></li><li><Link to={to('/faq')} className="block px-3 py-3 font-medium">FAQ</Link></li></ul></nav>
      </Modal>
    </>
  )
}

export function BottomNav({ className = '' }: { className?: string }) {
  const to = useTo(); const nav = useNavigate(); const loc = useLocation(); const cust = useCustomer(); const wish = useWishlistStore((s) => s.ids.length)
  const [search, setSearch] = useState(false); const [cats, setCats] = useState(false); const cs = useProductStore((s) => s.categories)
  const item = (label: string, icon: JSX.Element, onClick: () => void, active = false, badge = 0) => (
    <button onClick={onClick} aria-current={active ? 'page' : undefined} className={cn('flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] relative', active ? 'text-primary font-bold' : 'text-muted')}>
      <span className="relative">{icon}{badge > 0 && <span className="absolute -top-1 -right-2 bg-accent text-ink text-[9px] font-bold rounded-full min-w-[15px] h-[15px] flex items-center justify-center">{badge}</span>}</span>{label}</button>)
  return (
    <>
      <nav aria-label="Mobile shopping" className={cn('lg:hidden fixed bottom-0 inset-x-0 z-[60] flex bg-surface border-t border-line pb-[env(safe-area-inset-bottom)]', className)}>
        {item('Home', <Home size={20} />, () => nav(to('/')), loc.pathname === to('/'))}
        {item('Categories', <LayoutGrid size={20} />, () => setCats(true))}
        {item('Search', <Search size={20} />, () => setSearch(true))}
        {item('Wishlist', <Heart size={20} />, () => nav(to('/wishlist')), loc.pathname === to('/wishlist'), wish)}
        {item('Account', <User size={20} />, () => nav(to(cust ? '/account' : '/login')), loc.pathname.includes('/account') || loc.pathname.includes('/login'))}
      </nav>
      <SearchOverlay open={search} onClose={() => setSearch(false)} />
      <Modal open={cats} onClose={() => setCats(false)} title="Shop by category"><ul className="p-3">{cs.map((c) => <li key={c.id}><Link onClick={() => setCats(false)} to={to(`/shop?cat=${c.slug}`)} className="flex items-center justify-between px-3 py-3.5 border-b border-line/60"><span><b className="block text-sm">{c.name}</b><span className="text-xs text-muted">{c.blurb}</span></span>›</Link></li>)}</ul></Modal>
    </>
  )
}

export function FooterLinks() {
  const to = useTo()
  const cols = [
    ['Shop', [['All products', '/shop'], ['Seeds', '/shop?group=seeds'], ['Nuts & Dry Fruits', '/shop?group=nuts'], ['Herbal Products', '/shop?group=herbal'], ['Combo Offers', '/shop?group=combo']]],
    ['Company', [['About Us', '/about'], ['Blog', '/blog'], ['Contact Us', '/contact'], ['Bulk Orders', '/bulk-orders'], ['FAQ', '/faq']]],
    ['Help', [['Track Order', '/track'], ['Shipping Policy', '/policy/shipping'], ['Returns & Refunds', '/policy/returns'], ['Privacy Policy', '/policy/privacy'], ['Terms & Conditions', '/policy/terms']]],
  ] as const
  return <>{cols.map(([h, ls]) => <div key={h}><h3 className="text-sm font-bold uppercase tracking-widest mb-4 !font-body">{h}</h3><ul className="space-y-2.5 text-sm opacity-85">{ls.map(([l, p]) => <li key={l}><Link className="hover:underline" to={to(p)}>{l}</Link></li>)}</ul></div>)}</>
}
void NavLink; void useDesign
