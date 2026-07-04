'use client'

import * as React from 'react'
import type { Product, Category, Review, Order } from '@/lib/types'

async function fetchJson(url: string, opts?: RequestInit) {
  const res = await fetch(url, { ...opts, headers: { 'Content-Type': 'application/json', ...(opts?.headers || {}) } })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || 'Request failed')
  }
  return res.json()
}

export function useProducts(params?: { category?: string; q?: string; featured?: boolean; new?: boolean; sort?: string; minPrice?: number; maxPrice?: number; limit?: number }) {
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)
  const key = JSON.stringify(params || {})

  React.useEffect(() => {
    let active = true
    setLoading(true)
    const sp = new URLSearchParams()
    if (params?.category) sp.set('category', params.category)
    if (params?.q) sp.set('q', params.q)
    if (params?.featured) sp.set('featured', 'true')
    if (params?.new) sp.set('new', 'true')
    if (params?.sort) sp.set('sort', params.sort)
    if (params?.minPrice != null) sp.set('minPrice', String(params.minPrice))
    if (params?.maxPrice != null) sp.set('maxPrice', String(params.maxPrice))
    if (params?.limit) sp.set('limit', String(params.limit))
    fetchJson(`/api/products?${sp.toString()}`)
      .then((d) => { if (active) setProducts(d.products) })
      .catch(() => { if (active) setProducts([]) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [key])

  return { products, loading }
}

export function useProduct(slug: string | null) {
  const [product, setProduct] = React.useState<Product | null>(null)
  const [reviews, setReviews] = React.useState<Review[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!slug) { setProduct(null); setLoading(false); return }
    let active = true
    setLoading(true)
    fetchJson(`/api/products?slug=${encodeURIComponent(slug)}`)
      .then(async (d) => {
        if (!active) return
        const found = d.products[0]
        if (found) {
          const detail = await fetchJson(`/api/products/${found.id}`)
          if (!active) return
          setProduct(detail.product)
          setReviews(detail.product.reviews || [])
        } else {
          setProduct(null)
        }
      })
      .catch(() => { if (active) setProduct(null) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [slug])

  return { product, reviews, loading }
}

export function useCategories() {
  const [categories, setCategories] = React.useState<Category[]>([])
  React.useEffect(() => {
    fetchJson('/api/categories').then((d) => setCategories(d.categories)).catch(() => {})
  }, [])
  return categories
}

export function useOrders() {
  const [orders, setOrders] = React.useState<Order[]>([])
  const [loading, setLoading] = React.useState(true)
  const load = React.useCallback(() => {
    setLoading(true)
    fetchJson('/api/orders').then((d) => setOrders(d.orders)).catch(() => setOrders([])).finally(() => setLoading(false))
  }, [])
  React.useEffect(() => { load() }, [load])
  return { orders, loading, reload: load }
}

export { fetchJson }
