import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Phone, Mail, MapPin } from 'lucide-react'
import { Logo } from '@/components/common/ui'
import { SearchBox } from '@/components/common/Search'
import { NewsletterForm } from '@/components/forms/Forms'
import { AnnouncementBar, NavItems, HeaderIcons, MobileMenuButton, FooterLinks } from '@/layouts/shared'
import { useTo } from '@/hooks'
import { useSettingsStore } from '@/stores/settingsStore'

export function RoyalHeader() {
  const to = useTo(); const [s, setS] = useState(false)
  return (
    <header className="sticky top-0 z-50 shadow-lg">
      <AnnouncementBar className="bg-deep text-accent tracking-widest uppercase text-[11px] border-b border-accent/30" />
      <div className="bg-primary text-onprimary border-b border-accent/40">
        <div className="container-x flex items-center justify-between gap-4 h-[72px]">
          <div className="flex items-center"><MobileMenuButton className="-ml-2" /><Link to={to('/')} aria-label="Nayam Naturals home"><Logo light /></Link></div>
          <div className="hidden lg:block flex-1 max-w-md text-ink"><SearchBox /></div>
          <HeaderIcons onSearch={() => setS(!s)} />
        </div>
        <div className="hidden lg:block border-t border-accent/20"><div className="container-x flex justify-center"><NavItems itemClass="uppercase tracking-[0.14em] text-[11px] text-onprimary/90 hover:text-accent [&.is-active]:text-accent" /></div></div>
        {s && <div className="lg:hidden container-x pb-3 text-ink"><SearchBox autoFocus onDone={() => setS(false)} /></div>}
      </div>
    </header>
  )
}

export function RoyalFooter() {
  const to = useTo(); const st = useSettingsStore((x) => x.settings.store)
  return (
    <footer className="bg-deep text-onprimary mt-24 border-t-4 border-accent">
      <div className="container-x py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2"><Logo light /><p className="mt-4 text-sm opacity-80 max-w-sm font-head italic text-lg">Nature's Goodness. Purely Yours.</p>
          <ul className="mt-5 space-y-2 text-sm opacity-85"><li className="flex gap-2"><Phone size={16} className="text-accent" /> {st.phone}</li><li className="flex gap-2"><Mail size={16} className="text-accent" /> {st.email}</li><li className="flex gap-2"><MapPin size={16} className="text-accent" /> {st.address}</li></ul></div>
        <FooterLinks />
      </div>
      <div className="border-t border-accent/30"><div className="container-x py-8 grid md:grid-cols-2 gap-6 items-center"><div><h3 className="font-head text-xl text-accent">Join our newsletter</h3><p className="text-sm opacity-80">Recipes, offers and new arrivals.</p></div><div className="text-ink"><NewsletterForm dark /></div></div></div>
      <div className="border-t border-accent/20 py-5 text-center text-xs opacity-70 px-4">© {new Date().getFullYear()} Nayam Naturals · Prototype for client approval — products, prices and policies are demo content unless stated. · <Link className="underline" to={to('/policy/privacy')}>Privacy</Link> · <Link className="underline" to="/admin">Admin demo</Link> · <Link className="underline" to="/">Switch design</Link></div>
    </footer>
  )
}
