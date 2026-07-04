'use client'

import * as React from 'react'
import Image from 'next/image'
import { Heart, ShoppingBag, Star, Minus, Plus, ChevronRight, Truck, RefreshCw, ShieldCheck, Check, MessageSquare } from 'lucide-react'
import { useProduct } from '@/lib/use-data'
import { useProducts } from '@/lib/use-data'
import { useCart, useWishlist } from '@/lib/stores'
import { navigate } from '@/lib/router'
import { formatPrice, discountPercent, classNames } from '@/lib/format'
import { ProductCard } from '@/components/product-card'
import { SectionHeading } from '@/components/section-heading'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { fetchJson } from '@/lib/use-data'

export function ProductDetailPage({ slug }: { slug: string }) {
  const { product, reviews, loading } = useProduct(slug)
  const addItem = useCart((s) => s.addItem)
  const wishlist = useWishlist()
  const [size, setSize] = React.useState('')
  const [color, setColor] = React.useState('')
  const [qty, setQty] = React.useState(1)
  const [activeImg, setActiveImg] = React.useState(0)
  const [adding, setAdding] = React.useState(false)

  React.useEffect(() => {
    if (product) {
      setSize(product.sizes[0] || 'One Size')
      setColor(product.colors[0]?.name || 'Default')
      setActiveImg(0)
      setQty(1)
    }
  }, [product?.id])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <div className="grid gap-10 md:grid-cols-2">
          <div className="aspect-[4/5] animate-pulse rounded-2xl bg-muted" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
            <div className="h-24 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Product not found</h1>
        <Button onClick={() => navigate({ name: 'shop' })} className="mt-4">Back to Shop</Button>
      </div>
    )
  }

  const discount = discountPercent(product.price, product.compareAtPrice)
  const isWishlisted = wishlist.has(product.id)

  const addToCart = async () => {
    setAdding(true)
    addItem(product, { size, color, qty })
    toast.success(`${product.name} added to cart`, { description: `Size: ${size} · Color: ${color} · Qty: ${qty}` })
    setTimeout(() => setAdding(false), 500)
  }

  const buyNow = () => {
    addItem(product, { size, color, qty })
    navigate({ name: 'checkout' })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 lg:py-10">
      {/* breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <button onClick={() => navigate({ name: 'home' })} className="hover:text-gold">Home</button>
        <ChevronRight className="h-3 w-3" />
        <button onClick={() => navigate({ name: 'shop' })} className="hover:text-gold">Shop</button>
        <ChevronRight className="h-3 w-3" />
        {product.category && (
          <>
            <button onClick={() => navigate({ name: 'category', slug: product.category!.slug })} className="capitalize hover:text-gold">{product.category.name}</button>
            <ChevronRight className="h-3 w-3" />
          </>
        )}
        <span className="line-clamp-1 text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* gallery */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex gap-3 sm:flex-col">
            {(product.images.length ? product.images : ['/images/products/placeholder.png']).map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImg(i)}
                className={classNames(
                  'relative h-16 w-16 overflow-hidden rounded-lg border-2 transition sm:h-20 sm:w-20',
                  activeImg === i ? 'border-gold' : 'border-border hover:border-foreground/30'
                )}
              >
                <Image src={img} alt="" fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
          <div className="relative flex-1 overflow-hidden rounded-2xl border border-border bg-muted">
            <div className="relative aspect-[4/5]">
              <Image
                src={product.images[activeImg] || '/images/products/placeholder.png'}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              {discount > 0 && (
                <span className="absolute left-4 top-4 rounded-full bg-[#0E0E0E] px-3 py-1 text-xs font-semibold text-white">-{discount}%</span>
              )}
          </div>
          </div>
        </div>

        {/* info */}
        <div>
          <div className="flex items-center gap-2">
            {product.featured && <span className="rounded-full border border-gold/40 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">Featured</span>}
            {product.newArrival && <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-foreground">New Arrival</span>}
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={classNames('h-4 w-4', i < Math.round(product.rating) ? 'fill-gold text-gold' : 'text-muted-foreground/30')} />
              ))}
            </div>
            <span className="text-sm font-medium tabular-nums">{product.rating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
          </div>

          <div className="mt-5 flex items-end gap-3">
            <span className="font-display text-3xl font-bold">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="pb-1 text-lg text-muted-foreground line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
            {discount > 0 && (
              <span className="mb-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">Save {formatPrice((product.compareAtPrice || 0) - product.price)}</span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-foreground/80">{product.description}</p>

          {/* colors */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">Color: <span className="font-normal text-muted-foreground">{color}</span></span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    onClick={() => setColor(c.name)}
                    title={c.name}
                    className={classNames(
                      'relative h-9 w-9 rounded-full border-2 transition',
                      color === c.name ? 'border-gold' : 'border-border hover:border-foreground/30'
                    )}
                    style={{ backgroundColor: c.hex }}
                  >
                    {color === c.name && <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow" style={{ mixBlendMode: 'difference' }} />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* sizes */}
          {product.sizes.length > 0 && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-semibold">Size: <span className="font-normal text-muted-foreground">{size}</span></span>
                <button className="text-xs text-gold hover:underline">Size guide</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={classNames(
                      'min-w-12 rounded-lg border px-3 py-2.5 text-sm font-medium transition',
                      size === s ? 'border-[#0E0E0E] bg-[#0E0E0E] text-white' : 'border-border hover:border-foreground/40'
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* qty + add */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center rounded-full border border-border">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center rounded-l-full hover:bg-muted" aria-label="Decrease"><Minus className="h-4 w-4" /></button>
              <span className="w-12 text-center text-sm font-semibold tabular-nums">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="grid h-11 w-11 place-items-center rounded-r-full hover:bg-muted" aria-label="Increase"><Plus className="h-4 w-4" /></button>
            </div>
            <Button onClick={addToCart} disabled={adding} className="h-11 flex-1 rounded-full bg-[#0E0E0E] text-white hover:bg-[#1c1c1c]">
              <ShoppingBag className="h-4 w-4" /> {adding ? 'Adding...' : 'Add to Cart'}
            </Button>
            <button
              onClick={() => { wishlist.toggle(product.id); toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist') }}
              className={classNames('grid h-11 w-11 place-items-center rounded-full border transition', isWishlisted ? 'border-gold bg-gold/10 text-gold' : 'border-border hover:border-gold')}
              aria-label="Wishlist"
            >
              <Heart className={classNames('h-5 w-5', isWishlisted && 'fill-gold')} />
            </button>
          </div>
          <Button onClick={buyNow} variant="outline" className="mt-3 h-11 w-full rounded-full border-gold text-gold hover:bg-gold hover:text-gold-foreground">
            Buy It Now
          </Button>

          {/* stock */}
          <div className="mt-4 flex items-center gap-2 text-sm">
            {product.stock > 0 ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span className="text-emerald-700">In stock</span>
                {product.stock <= 10 && <span className="text-muted-foreground">· Only {product.stock} left!</span>}
              </>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
            <span className="text-muted-foreground">· SKU: {product.sku || '—'}</span>
          </div>

          {/* assurances */}
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-6">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'Over $150' },
              { icon: RefreshCw, title: '30-Day Returns', desc: 'Easy & free' },
              { icon: ShieldCheck, title: 'Secure Payment', desc: 'Encrypted' },
            ].map((a) => (
              <div key={a.title} className="flex flex-col items-center gap-1 text-center">
                <a.icon className="h-5 w-5 text-gold" />
                <div className="text-xs font-semibold">{a.title}</div>
                <div className="text-[10px] text-muted-foreground">{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* tabs: description / reviews */}
      <div className="mt-12">
        <Tabs defaultValue="description">
          <TabsList className="bg-muted/50">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
            <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-6">
            <div className="max-w-3xl text-sm leading-relaxed text-foreground/80">
              <p>{product.description}</p>
              <p className="mt-4">At PrimeStore, every piece is curated to deliver an experience of refined luxury. This item embodies our commitment to exceptional materials, considered design, and enduring quality — made to be treasured for seasons to come.</p>
              <ul className="mt-4 space-y-1.5">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" /> Premium materials sourced responsibly</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" /> Crafted with meticulous attention to detail</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" /> Designed for a refined, timeless aesthetic</li>
              </ul>
            </div>
          </TabsContent>
          <TabsContent value="reviews" className="mt-6">
            <ReviewsSection productId={product.id} reviews={reviews} rating={product.rating} />
          </TabsContent>
          <TabsContent value="shipping" className="mt-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-border p-5">
                <Truck className="h-6 w-6 text-gold" />
                <h4 className="mt-3 font-semibold">Shipping</h4>
                <p className="mt-2 text-sm text-muted-foreground">Free express shipping on orders over $150. Standard delivery 3–5 business days. International shipping available.</p>
              </div>
              <div className="rounded-2xl border border-border p-5">
                <RefreshCw className="h-6 w-6 text-gold" />
                <h4 className="mt-3 font-semibold">Returns</h4>
                <p className="mt-2 text-sm text-muted-foreground">Enjoy 30-day hassle-free returns. Items must be unworn with original tags. Refunds processed within 5–7 business days.</p>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* related */}
      <RelatedProducts categorySlug={product.category?.slug} excludeId={product.id} />
    </div>
  )
}

function ReviewsSection({ productId, reviews, rating }: { productId: string; reviews: any[]; rating: number }) {
  const [name, setName] = React.useState('')
  const [r, setR] = React.useState(5)
  const [title, setTitle] = React.useState('')
  const [comment, setComment] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [localReviews, setLocalReviews] = React.useState(reviews)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) { toast.error('Please write a comment'); return }
    setSubmitting(true)
    try {
      const d = await fetchJson('/api/reviews', {
        method: 'POST',
        body: JSON.stringify({ productId, rating: r, title, comment, name: name || 'Anonymous' }),
      })
      setLocalReviews([d.review, ...localReviews])
      setComment(''); setTitle(''); setName(''); setR(5)
      toast.success('Review submitted. Thank you!')
    } catch (e: any) {
      toast.error(e.message || 'Failed to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  const dist = [5, 4, 3, 2, 1].map((star) => ({ star, count: reviews.filter((rv) => rv.rating === star).length }))

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <div className="flex items-center gap-6 rounded-2xl bg-muted/40 p-5">
          <div className="text-center">
            <div className="font-display text-4xl font-bold">{rating.toFixed(1)}</div>
            <div className="mt-1 flex justify-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={classNames('h-4 w-4', i < Math.round(rating) ? 'fill-gold text-gold' : 'text-muted-foreground/30')} />)}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{reviews.length} reviews</div>
          </div>
          <div className="flex-1 space-y-1">
            {dist.map((d) => (
              <div key={d.star} className="flex items-center gap-2 text-xs">
                <span className="w-3">{d.star}</span>
                <Star className="h-3 w-3 fill-gold text-gold" />
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-gold" style={{ width: `${reviews.length ? (d.count / reviews.length) * 100 : 0}%` }} />
                </div>
                <span className="w-6 text-right tabular-nums text-muted-foreground">{d.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {localReviews.length === 0 ? (
            <p className="text-sm text-muted-foreground">No reviews yet. Be the first to share your thoughts!</p>
          ) : localReviews.map((rv) => (
            <div key={rv.id} className="rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#0E0E0E] text-sm font-bold text-gold">{rv.userName.charAt(0)}</div>
                  <div>
                    <div className="text-sm font-semibold">{rv.userName}</div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={classNames('h-3 w-3', i < rv.rating ? 'fill-gold text-gold' : 'text-muted-foreground/30')} />)}
                    </div>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(rv.createdAt).toLocaleDateString()}</span>
              </div>
              {rv.title && <h5 className="mt-3 text-sm font-semibold">{rv.title}</h5>}
              <p className="mt-1 text-sm text-foreground/80">{rv.comment}</p>
            </div>
          ))}
        </div>
      </div>

      {/* write review */}
      <form onSubmit={submit} className="h-fit rounded-2xl border border-border p-5">
        <h4 className="flex items-center gap-2 font-display text-lg font-bold"><MessageSquare className="h-5 w-5 text-gold" /> Write a Review</h4>
        <div className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-medium">Your Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Anonymous" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-gold" />
          </div>
          <div>
            <label className="text-xs font-medium">Rating</label>
            <div className="mt-1 flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button key={s} type="button" onClick={() => setR(s)}><Star className={classNames('h-6 w-6 transition', s <= r ? 'fill-gold text-gold' : 'text-muted-foreground/40 hover:text-gold')} /></button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium">Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Great product!" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none focus:border-gold" />
          </div>
          <div>
            <label className="text-xs font-medium">Comment</label>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4} placeholder="Share your experience..." className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-gold" />
          </div>
          <Button type="submit" disabled={submitting} className="w-full">{submitting ? 'Submitting...' : 'Submit Review'}</Button>
        </div>
      </form>
    </div>
  )
}

function RelatedProducts({ categorySlug, excludeId }: { categorySlug?: string; excludeId: string }) {
  const { products, loading } = useProducts({ category: categorySlug, limit: 5 })
  const related = products.filter((p) => p.id !== excludeId).slice(0, 4)
  if (!loading && related.length === 0) return null
  return (
    <div className="mt-16">
      <SectionHeading eyebrow="You May Also Like" title={<>Related <span className="gold-text-gradient">Products</span></>} />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
        {loading
          ? [1, 2, 3, 4].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-muted" />)
          : related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
    </div>
  )
}
