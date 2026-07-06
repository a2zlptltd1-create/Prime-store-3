'use client'

import * as React from 'react'

export type Route =
  | { name: 'home' }
  | { name: 'shop'; category?: string; q?: string }
  | { name: 'category'; slug: string }
  | { name: 'product'; slug: string }
  | { name: 'cart' }
  | { name: 'checkout' }
  | { name: 'about' }
  | { name: 'contact' }
  | { name: 'login' }
  | { name: 'account'; tab?: string }
  | { name: 'admin'; tab?: string }
  | { name: 'wishlist' }
  | { name: 'order-success'; order?: string }
  | { name: 'not-found' }

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '').replace(/^\//, '')
  const parts = h.split('?')
  const path = parts[0] || ''
  const query = new URLSearchParams(parts[1] || '')
  const seg = path.split('/').filter(Boolean)

  if (seg.length === 0) return { name: 'home' }
  switch (seg[0]) {
    case 'shop':
      return { name: 'shop', category: query.get('category') || undefined, q: query.get('q') || undefined }
    case 'category':
      return seg[1] ? { name: 'category', slug: seg[1] } : { name: 'shop' }
    case 'product':
      return seg[1] ? { name: 'product', slug: seg[1] } : { name: 'shop' }
    case 'cart':
      return { name: 'cart' }
    case 'checkout':
      return { name: 'checkout' }
    case 'about':
      return { name: 'about' }
    case 'contact':
      return { name: 'contact' }
    case 'login':
      return { name: 'login' }
    case 'account':
      return { name: 'account', tab: seg[1] || query.get('tab') || undefined }
    case 'admin':
      return { name: 'admin', tab: seg[1] || query.get('tab') || undefined }
    case 'wishlist':
      return { name: 'wishlist' }
    case 'order-success':
      return { name: 'order-success', order: seg[1] || query.get('order') || undefined }
    default:
      return { name: 'not-found' }
  }
}

export function routeToHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'shop': {
      const p = new URLSearchParams()
      if (route.category) p.set('category', route.category)
      if (route.q) p.set('q', route.q)
      const qs = p.toString()
      return '#/shop' + (qs ? `?${qs}` : '')
    }
    case 'category':
      return `#/category/${route.slug}`
    case 'product':
      return `#/product/${route.slug}`
    case 'cart':
      return '#/cart'
    case 'checkout':
      return '#/checkout'
    case 'about':
      return '#/about'
    case 'contact':
      return '#/contact'
    case 'login':
      return '#/login'
    case 'account':
      return '#/account' + (route.tab ? `?tab=${route.tab}` : '')
    case 'admin':
      return '#/admin' + (route.tab ? `?tab=${route.tab}` : '')
    case 'wishlist':
      return '#/wishlist'
    case 'order-success':
      return '#/order-success' + (route.order ? `?order=${route.order}` : '')
    default:
      return '#/'
  }
}

export function useRouter() {
  const [route, setRoute] = React.useState<Route>(() =>
    typeof window !== 'undefined' ? parseHash(window.location.hash) : { name: 'home' }
  )

  React.useEffect(() => {
    const onHash = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    }
    window.addEventListener('hashchange', onHash)
    if (!window.location.hash) window.location.hash = '#/'
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const navigate = React.useCallback((r: Route) => {
    window.location.hash = routeToHash(r)
  }, [])

  return { route, navigate }
}

// Standalone navigate function for use outside hooks
export function navigate(r: Route) {
  if (typeof window !== 'undefined') {
    window.location.hash = routeToHash(r)
  }
}
