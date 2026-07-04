'use client'

import * as React from 'react'
import { useRouter } from '@/lib/router'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ScrollToTop } from '@/components/scroll-to-top'
import { HomePage } from '@/components/pages/home'
import { ShopPage } from '@/components/pages/shop'
import { CategoryPage } from '@/components/pages/category'
import { ProductDetailPage } from '@/components/pages/product-detail'
import { CartPage } from '@/components/pages/cart'
import { CheckoutPage } from '@/components/pages/checkout'
import { AboutPage } from '@/components/pages/about'
import { ContactPage } from '@/components/pages/contact'
import { AuthPage } from '@/components/pages/auth'
import { AccountPage } from '@/components/pages/account'
import { AdminPage } from '@/components/pages/admin'
import { WishlistPage } from '@/components/pages/wishlist'
import { OrderSuccessPage } from '@/components/pages/order-success'
import { motion, AnimatePresence } from 'framer-motion'

export function AppShell() {
  const { route } = useRouter()

  const page = React.useMemo(() => {
    switch (route.name) {
      case 'home': return <HomePage />
      case 'shop': return <ShopPage initialCategory={route.category} initialQuery={route.q} />
      case 'category': return <CategoryPage slug={route.slug} />
      case 'product': return <ProductDetailPage slug={route.slug} />
      case 'cart': return <CartPage />
      case 'checkout': return <CheckoutPage />
      case 'about': return <AboutPage />
      case 'contact': return <ContactPage />
      case 'login': return <AuthPage />
      case 'account': return <AccountPage tab={route.tab} />
      case 'admin': return <AdminPage tab={route.tab} />
      case 'wishlist': return <WishlistPage />
      case 'order-success': return <OrderSuccessPage orderNumber={route.order} />
      default: return <HomePage />
    }
  }, [route])

  const isAdmin = route.name === 'admin'

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route.name + (route.name === 'product' ? route.slug : '') + (route.name === 'category' ? route.slug : '')}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.3 }}
          >
            {page}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  )
}
