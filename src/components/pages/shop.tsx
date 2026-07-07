'use client'

import * as React from 'react'
import { SlidersHorizontal, Search, X } from 'lucide-react'
import { useProducts, useCategories } from '@/lib/use-data'
import { ProductCard } from '@/components/product-card'
import { navigate } from '@/lib/router'
import { Slider } from '@/components/ui/slider'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { motion } from 'framer-motion'

const SORTS = [
  { value: 'latest', label: 'Latest' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

const PRICE_MAX = 12000 // Rs. 12,000 — max price filter (PKR)

export function ShopPage({ initialCategory, initialQuery }: { initialCategory?: string; initialQuery?: string }) {
  const categories = useCategories()
  const [category, setCategory] = React.useState<string | undefined>(initialCategory)
  const [query, setQuery] = React.useState(initialQuery || '')
  const [sort, setSort] = React.useState('latest')
  const [priceRange, setPriceRange] = React.useState<number[]>([0, PRICE_MAX])
  const [appliedPrice, setAppliedPrice] = React.useState<[number, number]>([0, PRICE_MAX])
  const [mobileFilters, setMobileFilters] = React.useState(false)

  React.useEffect(() => { setCategory(initialCategory) }, [initialCategory])
  React.useEffect(() => { setQuery(initialQuery || '') }, [initialQuery])

  const { products, loading } = useProducts({
    category,
    q: query,
    sort,
    minPrice: appliedPrice[0],
    maxPrice: appliedPrice[1],
  })

  const applyPrice = () => setAppliedPrice([priceRange[0], priceRange[1]])
  const resetFilters = () => {
    setCategory(undefined); setQuery(''); setPriceRange([0, PRICE_MAX]); setAppliedPrice([0, PRICE_MAX]); setSort('latest')
    navigate({ name: 'shop' })
  }

  const selectCategory = (slug: string | undefined) => {
    setCategory(slug)
    if (slug) navigate({ name: 'shop', category: slug })
    else navigate({ name: 'shop' })
  }

  const activeCategoryName = category ? categories.find((c) => c.slug === category)?.name : null

  const PriceFilter = (
    <div>
      <h4 className="mb-3 text-sm font-semibold uppercase tracking-wider text-foreground">Price Range</h4>
      <div className="px-1">
        <Slider value={priceRange} onValueChange={(v) => setPriceRange(v as number[])} min={0} max={PRICE_MAX} step={100} className="py-2" />
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="rounded-md bg-muted px-2 py-1 font-medium tabular-nums">Rs. {priceRange[0].toLocaleString('en-US')}</span>
          <span className="text-muted-foreground">to</span>
          <span className="rounded-md bg-muted px-2 py-1 font-medium tabular-nums">Rs. {priceRange[1].toLocaleString('en-US')}</span>
        </div>
        <Button onClick={applyPrice} size="sm" className="mt-3 w-full">Apply Price</Button>
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
      {/* header */}
      <div className="mb-6">
        <div className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">Shop</div>
        <h1 className="mt-2 font-display text-4xl font-bold">
          {activeCategoryName || 'All Products'}
        </h1>
        <p className="mt-2 text-muted-foreground">Discover premium pieces curated for the discerning few.</p>
      </div>

      {/* top category filter bar (pills) */}
      <div className="mb-6 -mx-4 overflow-x-auto px-4 pb-1 no-scrollbar">
        <div className="flex gap-2">
          <button
            onClick={() => selectCategory(undefined)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${!category ? 'border-[#0E0E0E] bg-[#0E0E0E] text-white' : 'border-border bg-background text-foreground hover:border-foreground/40'}`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => selectCategory(c.slug)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${category === c.slug ? 'border-[#0E0E0E] bg-[#0E0E0E] text-white' : 'border-border bg-background text-foreground hover:border-foreground/40'}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* search + sort row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="h-11 w-full rounded-full border border-border bg-background pl-10 pr-4 text-sm outline-none focus:border-gold"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="h-11 w-[180px] rounded-full"><SelectValue placeholder="Sort by" /></SelectTrigger>
            <SelectContent>
              {SORTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Sheet open={mobileFilters} onOpenChange={setMobileFilters}>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-11 rounded-full lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Price</Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] overflow-y-auto p-5">
              <h3 className="mb-4 font-display text-lg font-bold">Price Filter</h3>
              {PriceFilter}
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex gap-8">
        {/* price sidebar (desktop) */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-24 rounded-2xl border border-border bg-background p-5">
            <h3 className="mb-4 font-display text-lg font-bold">Price</h3>
            {PriceFilter}
            <Button variant="outline" onClick={resetFilters} className="mt-5 w-full">Clear Filters</Button>
          </div>
        </aside>

        {/* grid */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {loading ? 'Loading...' : <>{products.length} <span className="hidden sm:inline">products</span></>}
            </p>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => <div key={i} className="aspect-square animate-pulse rounded-2xl bg-muted" />)}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-20 text-center">
              <p className="font-display text-xl font-semibold">No products found</p>
              <p className="mt-2 text-sm text-muted-foreground">Try adjusting your filters or search.</p>
              <Button onClick={resetFilters} variant="outline" className="mt-4">Reset filters</Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
