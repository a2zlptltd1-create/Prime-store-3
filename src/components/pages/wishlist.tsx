'use client'

import * as React from 'react'
import { Heart, ArrowRight, ShoppingBag } from 'lucide-react'
import { useWishlist } from '@/lib/stores'
import { useProducts } from '@/lib/use-data'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { navigate } from '@/lib/router'

export function WishlistPage() {
  const ids = useWishlist((s) => s.ids)
  const { products, loading } = useProducts({ limit: 100 })
  const wished = products.filter((p) => ids.includes(p.id))

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-gold/10">
          <Heart className="h-6 w-6 fill-gold text-gold" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">My Wishlist</h1>
          <p className="text-muted-foreground">{ids.length} {ids.length === 1 ? 'item' : 'items'} saved</p>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-muted" />)}
        </div>
      ) : wished.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center">
          <Heart className="mx-auto h-12 w-12 text-muted-foreground/40" />
          <p className="mt-4 font-display text-xl font-semibold">Your wishlist is empty</p>
          <p className="mt-1 text-sm text-muted-foreground">Save your favorite items here for later.</p>
          <Button onClick={() => navigate({ name: 'shop' })} className="mt-5 rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">
            <ShoppingBag className="h-4 w-4" /> Discover Products <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {wished.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </div>
  )
}
