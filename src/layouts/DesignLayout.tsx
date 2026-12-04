import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { OrganicHeader, OrganicFooter } from '@/designs/organic/OrganicChrome'
import { BottomNav } from '@/layouts/shared'
import { CartDrawer } from '@/components/cart/Cart'
import { WhatsAppFab, WhatsAppDialog } from '@/components/common/WhatsApp'

/** Storefront shell: header, footer, mobile bottom nav, cart drawer and WhatsApp assistance. */
export default function StoreLayout() {
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  return (
    <div data-design="organic" className="flex flex-col min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:bg-white focus:p-3 focus:rounded">Skip to content</a>
      <OrganicHeader />
      <motion.main id="main" key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }} className="flex-1 pb-16 lg:pb-0"><Outlet /></motion.main>
      <OrganicFooter />
      <BottomNav className="rounded-t-2xl shadow-[0_-4px_20px_rgba(0,0,0,.08)]" />
      <CartDrawer /><WhatsAppFab /><WhatsAppDialog />
    </div>
  )
}
