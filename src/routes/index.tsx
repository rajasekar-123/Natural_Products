import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import DesignLayout from '@/layouts/DesignLayout'
import { Toaster } from '@/components/common/ui'
import { GridSkeleton } from '@/components/common/ui'
import { useDesign } from '@/hooks'

// Code splitting: each area is its own chunk.
const Preview = lazy(() => import('@/pages/preview/Preview'))
const RoyalHome = lazy(() => import('@/designs/royal/RoyalHome'))
const OrganicHome = lazy(() => import('@/designs/organic/OrganicHome'))
const Shop = lazy(() => import('@/pages/customer/Shop'))
const Product = lazy(() => import('@/pages/customer/Product'))
const Cart = lazy(() => import('@/pages/customer/Cart'))
const Checkout = lazy(() => import('@/pages/customer/Checkout'))
const Auth = lazy(() => import('@/pages/customer/Auth'))
const Account = lazy(() => import('@/pages/customer/Account'))
const NotFound = lazy(() => import('@/pages/customer/NotFound'))
const misc = (k: string) => lazy(() => import('@/pages/customer/Misc').then((m) => ({ default: (m as any)[k] })))
const Wishlist = misc('Wishlist'), Track = misc('Track'), About = misc('About'), Contact = misc('Contact'), Faq = misc('Faq'), Bulk = misc('Bulk'), Policy = misc('Policy'), BlogList = misc('BlogList'), BlogPost = misc('BlogPost')
const AdminShell = lazy(() => import('@/pages/admin/AdminShell'))
const AdminLogin = lazy(() => import('@/pages/admin/AdminShell').then((m) => ({ default: m.AdminLogin })))
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'))
const AdminProducts = lazy(() => import('@/pages/admin/Products'))
const AdminOrders = lazy(() => import('@/pages/admin/Orders'))
const AdminInventory = lazy(() => import('@/pages/admin/InventoryCustomers').then((m) => ({ default: m.AdminInventory })))
const AdminCustomers = lazy(() => import('@/pages/admin/InventoryCustomers').then((m) => ({ default: m.AdminCustomers })))
const AdminMarketing = lazy(() => import('@/pages/admin/Marketing'))
const AdminContent = lazy(() => import('@/pages/admin/ContentSettings').then((m) => ({ default: m.AdminContent })))
const AdminSettings = lazy(() => import('@/pages/admin/ContentSettings').then((m) => ({ default: m.AdminSettings })))

const HomeSwitch = () => (useDesign() === 'royal' ? <RoyalHome /> : <OrganicHome />)
const Fallback = () => <div className="container-x py-10"><GridSkeleton n={4} /></div>

export default function AppRoutes() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route path="/" element={<Preview />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminShell />}>
          <Route index element={<Dashboard />} /><Route path="products" element={<AdminProducts />} /><Route path="orders" element={<AdminOrders />} /><Route path="inventory" element={<AdminInventory />} />
          <Route path="customers" element={<AdminCustomers />} /><Route path="marketing" element={<AdminMarketing />} /><Route path="content" element={<AdminContent />} /><Route path="settings" element={<AdminSettings />} /><Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="/:design" element={<DesignLayout />}>
          <Route index element={<HomeSwitch />} /><Route path="shop" element={<Shop />} /><Route path="product/:slug" element={<Product />} /><Route path="cart" element={<Cart />} /><Route path="checkout" element={<Checkout />} />
          <Route path="login" element={<Auth mode="login" />} /><Route path="register" element={<Auth mode="register" />} /><Route path="forgot-password" element={<Auth mode="forgot" />} />
          <Route path="account/*" element={<Account />} /><Route path="wishlist" element={<Wishlist />} /><Route path="track" element={<Track />} />
          <Route path="about" element={<About />} /><Route path="contact" element={<Contact />} /><Route path="faq" element={<Faq />} /><Route path="blog" element={<BlogList />} /><Route path="blog/:slug" element={<BlogPost />} />
          <Route path="bulk-orders" element={<Bulk />} /><Route path="policy/:type" element={<Policy />} /><Route path="*" element={<NotFound />} />
        </Route>
        <Route path="*" element={<NotFound bare />} />
      </Routes>
      <Toaster />
    </Suspense>
  )
}
