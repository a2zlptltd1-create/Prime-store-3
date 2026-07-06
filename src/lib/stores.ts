'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CartItem, Product } from '@/lib/types'

interface CartState {
  items: CartItem[]
  couponCode: string | null
  addItem: (product: Product, opts: { size: string; color: string; qty?: number }) => void
  removeItem: (productId: string, size: string, color: string) => void
  updateQty: (productId: string, size: string, color: string, qty: number) => void
  clearCart: () => void
  setCoupon: (code: string | null) => void
  count: () => number
  subtotal: () => number
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      couponCode: null,
      addItem: (product, opts) => {
        const qty = opts.qty ?? 1
        set((state) => {
          const idx = state.items.findIndex(
            (i) =>
              i.productId === product.id &&
              i.size === opts.size &&
              i.color === opts.color
          )
          let items: CartItem[]
          if (idx >= 0) {
            items = [...state.items]
            items[idx] = { ...items[idx], qty: Math.min(items[idx].qty + qty, product.stock) }
          } else {
            items = [
              ...state.items,
              {
                productId: product.id,
                name: product.name,
                slug: product.slug,
                price: product.price,
                image: product.images[0] ?? '',
                qty: Math.min(qty, product.stock),
                size: opts.size,
                color: opts.color,
                stock: product.stock,
              },
            ]
          }
          return { items }
        })
      },
      removeItem: (productId, size, color) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.size === size && i.color === color)
          ),
        })),
      updateQty: (productId, size, color, qty) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.productId === productId && i.size === size && i.color === color
              ? { ...i, qty: Math.max(1, Math.min(qty, i.stock)) }
              : i
          ),
        })),
      clearCart: () => set({ items: [], couponCode: null }),
      setCoupon: (code) => set({ couponCode: code }),
      count: () => get().items.reduce((s, i) => s + i.qty, 0),
      subtotal: () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
    }),
    {
      name: 'ps-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

interface WishlistState {
  ids: string[]
  toggle: (id: string) => void
  has: (id: string) => boolean
  remove: (id: string) => void
  clear: () => void
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({
          ids: state.ids.includes(id)
            ? state.ids.filter((x) => x !== id)
            : [...state.ids, id],
        })),
      has: (id) => get().ids.includes(id),
      remove: (id) => set((state) => ({ ids: state.ids.filter((x) => x !== id) })),
      clear: () => set({ ids: [] }),
    }),
    {
      name: 'ps-wishlist',
      storage: createJSONStorage(() => localStorage),
    }
  )
)

interface AuthState {
  user: { id: string; email: string; name: string; role: 'CUSTOMER' | 'ADMIN' } | null
  setUser: (u: AuthState['user']) => void
  logout: () => void
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (u) => set({ user: u }),
      logout: () => set({ user: null }),
    }),
    {
      name: 'ps-auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
