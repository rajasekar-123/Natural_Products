import { useEffect } from 'react'
import { Outlet, useParams, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RoyalHeader, RoyalFooter } from '@/designs/royal/RoyalChrome'
import { OrganicHeader, OrganicFooter } from '@/designs/organic/OrganicChrome'
import { BottomNav } from '@/layouts/shared'
import { CartDrawer } from '@/components/cart/Cart'
import { WhatsAppFab, WhatsAppDialog } from '@/components/common/WhatsApp'
import NotFound from '@/pages/customer/NotFound'
import { useDesignStore } from '@/stores/designStore'

/** Wraps every customer page; the `data-design` attribute swaps tokens (colour, type, radius). */
export default function DesignLayout() {
  const { design } = useParams(); const loc = useLocation(); const select = useDesignStore((s) => s.select)
  const valid = design === 'royal' || design === 'organic'
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => { if (valid) select(design) }, [design])
  if (!valid) return <NotFound bare />
  const royal = design === 'royal'
  return (
    <div data-design={design} className="flex flex-col min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:bg-white focus:p-3 focus:rounded">Skip to content</a>
      {royal ? <RoyalHeader /> : <OrganicHeader />}
      <motion.main id="main" key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="flex-1 pb-16 lg:pb-0"><Outlet /></motion.main>
      {royal ? <RoyalFooter /> : <OrganicFooter />}
      <BottomNav className={royal ? '!bg-deep !text-onprimary [&_button]:!text-onprimary/70 [&_[aria-current=page]]:!text-accent' : 'rounded-t-2xl shadow-[0_-4px_20px_rgba(0,0,0,.08)]'} />
      <CartDrawer /><WhatsAppFab /><WhatsAppDialog />
    </div>
  )
}
