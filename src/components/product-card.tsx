'use client'

import * as React from 'react'
import Image from 'next/image'
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Product } from '@/lib/types'
import { formatPrice, discountPercent } from '@/lib/format'
import { useCart, useWishlist } from '@/lib/stores'
import { navigate } from '@/lib/router'
import { toast } from 'sonner'
import { useAuth } from '@/lib/stores'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const addItem = useCart((s) => s.addItem)
  const wishlist = useWishlist()
  const isWishlisted = wishlist.has(product.id)
  const [imgLoaded, setImgLoaded] = React.useState(false)

  const discount = discountPercent(product.price, product.compareAtPrice)

  const quickAdd = (e: React.MouseEvent) => {
    e.stopPropagation()
    addItem(product, { size: product.sizes[0] || 'One Size', color: product.colors[0]?.name || 'Default', qty: 1 })
    toast.success(`${product.name} added to cart`)
  }

  const toggleWish = (e: React.MouseEvent) => {
    e.stopPropagation()
    wishlist.toggle(product.id)
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
  }

  const go = () => navigate({ name: 'product', slug: product.slug })

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.3) }}
      className="group relative flex cursor-pointer flex-col"
      onClick={go}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
        {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-muted" />}
        <Image
          src={product.images[0] || '/images/products/placeholder.png'}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          onLoad={() => setImgLoaded(true)}
          className={classNames_(
            'object-cover transition-all duration-700 group-hover:scale-105',
            imgLoaded ? 'opacity-100' : 'opacity-0'
          )}
        />

        {/* badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-[#0E0E0E] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white shadow">
              -{discount}%
            </span>
          )}
          {product.newArrival && (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-foreground shadow">
              New
            </span>
          )}
          {product.featured && !product.newArrival && (
            <span className="rounded-full border border-gold/40 bg-background/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-foreground backdrop-blur">
              Featured
            </span>
          )}
        </div>

        {/* wishlist */}
        <button
          onClick={toggleWish}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/85 backdrop-blur transition hover:bg-background"
        >
          <Heart className={classNames_('h-4 w-4', isWishlisted ? 'fill-gold text-gold' : 'text-foreground')} />
        </button>

        {/* hover actions */}
        <div className="absolute inset-x-3 bottom-3 flex translate-y-3 gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            onClick={quickAdd}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#0E0E0E] text-xs font-semibold uppercase tracking-wider text-white shadow-luxe transition hover:bg-[#1c1c1c]"
          >
            <ShoppingBag className="h-4 w-4" /> Add
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); go() }}
            aria-label="Quick view"
            className="grid h-10 w-10 place-items-center rounded-full bg-background text-foreground shadow-luxe transition hover:bg-muted"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* info */}
      <div className="mt-3 flex flex-col gap-1">
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Star className="h-3 w-3 fill-gold text-gold" />
          <span className="tabular-nums">{product.rating.toFixed(1)}</span>
          <span className="text-muted-foreground/60">({product.reviewCount})</span>
        </div>
        <h3 className="line-clamp-1 font-display text-sm font-semibold text-foreground transition-colors group-hover:text-gold">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function classNames_(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}
