'use client'

import * as React from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Sparkles, Star, Quote } from 'lucide-react'
import { useProducts } from '@/lib/use-data'
import { useCategories } from '@/lib/use-data'
import { ProductCard } from '@/components/product-card'
import { SectionHeading } from '@/components/section-heading'
import { navigate } from '@/lib/router'
import { formatPrice } from '@/lib/format'

const slides = [
  {
    img: '/images/hero/hero-1.png',
    eyebrow: 'Autumn / Winter Collection',
    title: 'Elegance,\nRedefined',
    desc: 'Discover tailored silhouettes and timeless pieces crafted for the modern connoisseur.',
    cta: 'Shop Clothes',
    route: { name: 'category' as const, slug: 'clothes' },
  },
  {
    img: '/images/hero/hero-2.png',
    eyebrow: 'Luxury Beauty Edit',
    title: 'Radiance in\nEvery Drop',
    desc: 'Indulge in fragrances, skincare, and color crafted to make you glow.',
    cta: 'Shop Cosmetics',
    route: { name: 'category' as const, slug: 'cosmetics' },
  },
  {
    img: '/images/hero/hero-3.png',
    eyebrow: 'Footwear Couture',
    title: 'Step Into\nLuxury',
    desc: 'From hand-welted oxfords to statement heels — walk in unparalleled craftsmanship.',
    cta: 'Shop Shoes',
    route: { name: 'category' as const, slug: 'shoes' },
  },
]

export function HomePage() {
  const { products: featured, loading: lf } = useProducts({ featured: true, limit: 8 })
  const { products: arrivals, loading: la } = useProducts({ new: true, limit: 8 })
  const categories = useCategories()
  const [active, setActive] = React.useState(0)

  React.useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % slides.length), 5500)
    return () => clearInterval(t)
  }, [])

  return (
    <div>
      {/* HERO */}
      <section className="relative h-[78vh] min-h-[520px] w-full overflow-hidden bg-[#0B0B0B]">
        <AnimatePresence mode="wait">
          {slides.map((s, i) =>
            i === active ? (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="absolute inset-0"
              >
                <Image
                  src={s.img}
                  alt={s.title}
                  fill
                  priority={i === 0}
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </motion.div>
            ) : null
          )}
        </AnimatePresence>

        <div className="relative z-10 mx-auto flex h-full max-w-7xl items-center px-4 lg:px-6">
          <div className="max-w-xl text-white">
            <AnimatePresence mode="wait">
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-gold" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">{slides[active].eyebrow}</span>
                </div>
                <h1 className="mt-4 whitespace-pre-line font-display text-5xl font-bold leading-[1.05] sm:text-6xl lg:text-7xl">
                  {slides[active].title}
                </h1>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">{slides[active].desc}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() => navigate(slides[active].route)}
                    className="group inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-gold-foreground shadow-gold transition hover:opacity-90"
                  >
                    {slides[active].cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                  <button
                    onClick={() => navigate({ name: 'shop' })}
                    className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/10"
                  >
                    Explore All
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* dots */}
        <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${i === active ? 'w-8 bg-gold' : 'w-3 bg-white/40 hover:bg-white/70'}`}
            />
          ))}
        </div>
      </section>

      {/* CATEGORY HIGHLIGHTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-20">
        <SectionHeading
          eyebrow="Curated Collections"
          title={<>Shop by <span className="gold-text-gradient">Category</span></>}
          subtitle="Three worlds of luxury, each crafted to elevate your everyday."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {categories.length === 0
            ? [1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse rounded-2xl bg-muted" />)
            : categories.map((c, i) => (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                onClick={() => navigate({ name: 'category', slug: c.slug })}
                className="group relative h-80 overflow-hidden rounded-2xl text-left"
              >
                <Image src={c.image || ''} alt={c.name} fill sizes="(max-width:768px) 100vw, 33vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">{c.productCount} products</div>
                  <h3 className="mt-1 font-display text-2xl font-bold">{c.name}</h3>
                  <p className="mt-1 line-clamp-1 text-sm text-white/70">{c.description}</p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
                    Discover <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-20">
          <div className="flex items-end justify-between gap-4">
            <SectionHeading
              align="left"
              eyebrow="Editor's Picks"
              title={<>Featured <span className="gold-text-gradient">Products</span></>}
              subtitle="Hand-selected pieces our stylists love this season."
            />
            <button
              onClick={() => navigate({ name: 'shop' })}
              className="hidden shrink-0 items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-semibold transition hover:border-gold hover:text-gold sm:inline-flex"
            >
              View All <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {lf
              ? [1, 2, 3, 4].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-muted" />)
              : featured.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </div>
      </section>

      {/* DISCOUNT BANNER */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-[#0B0B0B] px-6 py-14 text-center sm:px-12 lg:py-20"
        >
          <div className="pointer-events-none absolute inset-0 opacity-50">
            <div className="absolute -left-20 top-0 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />
            <div className="absolute -right-20 bottom-0 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
          </div>
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">
              <Sparkles className="h-3.5 w-3.5" /> Limited Time Offer
            </div>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-4xl font-bold text-white sm:text-5xl">
              Get <span className="gold-text-gradient">20% Off</span> Your First Order
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm text-white/70">
              Use code <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono font-semibold text-gold">WELCOME20</span> at checkout. Valid on orders over Rs. 8,000.
            </p>
            <button
              onClick={() => navigate({ name: 'shop' })}
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gold px-8 py-3.5 text-sm font-semibold text-gold-foreground shadow-gold transition hover:opacity-90"
            >
              Shop Now <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="mx-auto max-w-7xl px-4 pb-16 lg:px-6 lg:pb-20">
        <SectionHeading
          eyebrow="Just Dropped"
          title={<>New <span className="gold-text-gradient">Arrivals</span></>}
          subtitle="The latest additions to our premium collection."
          action={{ label: 'View all products', route: { name: 'shop' } }}
        />
        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {la
            ? [1, 2, 3, 4].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-xl bg-muted" />)
            : arrivals.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-20">
          <SectionHeading
            eyebrow="Loved by Thousands"
            title={<>What Our <span className="gold-text-gradient">Clients Say</span></>}
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { name: 'Ayesha K.', role: 'Verified Buyer', text: 'The craftsmanship is impeccable. My blazer fits like it was tailored just for me. PrimeStore is my go-to for premium fashion.', rating: 5 },
              { name: 'Daniyal N.', role: 'Verified Buyer', text: 'Ordered the oxford shoes — the leather quality is exceptional. Delivery was quick and packaging felt luxurious.', rating: 5 },
              { name: 'Sara L.', role: 'Verified Buyer', text: 'The Élixir Noir perfume lasts all day and smells divine. I have already placed three more orders. Absolutely love it!', rating: 5 },
            ].map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="rounded-2xl border border-border bg-background p-6"
              >
                <Quote className="h-8 w-8 text-gold/40" />
                <div className="mt-3 flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, j) => <Star key={j} className="h-4 w-4 fill-gold text-gold" />)}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-foreground/80">{t.text}</p>
                <div className="mt-5 flex items-center gap-3">
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-[#0E0E0E] font-display text-sm font-bold text-gold">{t.name.charAt(0)}</div>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
