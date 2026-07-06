'use client'

import * as React from 'react'
import Image from 'next/image'
import { useProducts, useCategories, fetchJson } from '@/lib/use-data'
import { ProductCard } from '@/components/product-card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { ChevronRight } from 'lucide-react'
import { navigate } from '@/lib/router'
import type { Category } from '@/lib/types'
import { motion } from 'framer-motion'

const SORTS = [
  { value: 'latest', label: 'Latest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

export function CategoryPage({ slug }: { slug: string }) {
  const [sort, setSort] = React.useState('latest')
  const { products, loading } = useProducts({ category: slug, sort })
  const allCats = useCategories()
  const category = allCats.find((c) => c.slug === slug)

  return (
    <div>
      {/* hero */}
      <section className="relative h-[44vh] min-h-[300px] w-full overflow-hidden bg-[#0B0B0B]">
        {category?.image && (
          <Image src={category.image} alt={category.name} fill priority sizes="100vw" className="object-cover opacity-70" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/30" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-10 lg:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <nav className="flex items-center gap-1.5 text-xs text-white/70">
              <button onClick={() => navigate({ name: 'home' })} className="hover:text-gold">Home</button>
              <ChevronRight className="h-3 w-3" />
              <button onClick={() => navigate({ name: 'shop' })} className="hover:text-gold">Shop</button>
              <ChevronRight className="h-3 w-3" />
              <span className="text-gold capitalize">{slug}</span>
            </nav>
            <h1 className="mt-2 font-display text-5xl font-bold capitalize text-white sm:text-6xl">{category?.name || slug}</h1>
            <p className="mt-3 max-w-xl text-sm text-white/80">{category?.description}</p>
          </motion.div>
        </div>
      </section>

      {/* products */}
      <div className="mx-auto max-w-7xl px-4 py-10 lg:px-6 lg:py-14">
        <div className="mb-6 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{loading ? 'Loading...' : <>{products.length} products</>}</p>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="h-10 w-[180px] rounded-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-muted" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-20 text-center">
            <p className="font-display text-xl font-semibold">No products in this category yet</p>
            <Button onClick={() => navigate({ name: 'shop' })} className="mt-4">Browse all products</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
