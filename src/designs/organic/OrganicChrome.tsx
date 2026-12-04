import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/common/ui'
import { SearchBox } from '@/components/common/Search'
import { NewsletterForm } from '@/components/forms/Forms'
import { AnnouncementBar, NavItems, HeaderIcons, MobileMenuButton, FooterLinks } from '@/layouts/shared'
import { useTo } from '@/hooks'

export function OrganicHeader() {
  const to = useTo(); const [s, setS] = useState(false)
  return (
    <header className="sticky top-0 z-50">
      <AnnouncementBar className="bg-primary text-onprimary font-medium" />
      <div className="bg-bg/90 backdrop-blur border-b border-line">
        <div className="container-x flex items-center justify-between h-16 gap-4">
          <div className="flex items-center"><MobileMenuButton className="-ml-2" /><Link to={to('/')} aria-label="Nayam Naturals home"><Logo /></Link></div>
          <div className="hidden lg:block"><NavItems itemClass="font-semibold text-ink/80 hover:text-primary [&.is-active]:text-primary [&.is-active]:bg-primary/10 rounded-full px-3" /></div>
          <HeaderIcons onSearch={() => setS(!s)} iconClass="hover:!bg-primary/10" />
        </div>
        {s && <div className="container-x pb-3"><SearchBox autoFocus onDone={() => setS(false)} /></div>}
      </div>
    </header>
  )
}
export function OrganicFooter() {
  const to = useTo()
  return (
    <footer className="mt-20 pb-20 lg:pb-0">
      <div className="container-x"><div className="bg-sand rounded-[28px] p-8 md:p-12 grid md:grid-cols-2 gap-6 items-center bg-[#EDE4D3]"><div><h2 className="text-2xl md:text-3xl">Fresh picks, straight to your inbox.</h2><p className="text-sm text-muted mt-2">Recipes, offers and new arrivals — no spam.</p></div><NewsletterForm /></div></div>
      <div className="container-x py-12 grid gap-8 grid-cols-2 lg:grid-cols-5">
        <div className="col-span-2"><Logo /><p className="text-sm text-muted mt-3 max-w-xs">Simple, wholesome ingredients for a healthier everyday routine.</p></div>
        <FooterLinks />
      </div>
      <div className="container-x border-t border-line py-5 text-xs text-muted flex flex-wrap gap-x-4 gap-y-1 justify-between"><span>© {new Date().getFullYear()} Nayam Naturals · Client approval prototype (demo content)</span><span><Link className="underline" to={to('/policy/privacy')}>Privacy</Link> · <Link className="underline" to="/admin">Admin demo</Link> · <Link className="underline" to="/">Switch design</Link></span></div>
    </footer>
  )
}
