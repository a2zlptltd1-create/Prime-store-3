'use client'

import * as React from 'react'
import Image from 'next/image'
import { Award, Gem, Leaf, Users, Target, Eye, Sparkles, ArrowRight } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { Button } from '@/components/ui/button'
import { navigate } from '@/lib/router'
import { motion } from 'framer-motion'

export function AboutPage() {
  return (
    <div>
      {/* hero */}
      <section className="relative h-[52vh] min-h-[360px] overflow-hidden bg-[#0B0B0B]">
        <Image src="/images/hero/hero-1.png" alt="PrimeStore" fill priority sizes="100vw" className="object-cover opacity-50" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-black/30" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-center justify-center px-4 text-center text-white lg:px-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4 text-gold" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">Our Story</span>
            </div>
            <h1 className="mt-4 font-display text-5xl font-bold sm:text-6xl">Crafting <span className="gold-text-gradient">Timeless Luxury</span></h1>
            <p className="mx-auto mt-4 max-w-xl text-sm text-white/80 sm:text-base">PrimeStore was born from a passion for refined craftsmanship — a curated destination where fashion, footwear, and beauty meet uncompromising quality.</p>
          </motion.div>
        </div>
      </section>

      {/* story */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
            <SectionHeading align="left" eyebrow="Established 2024" title={<>A Legacy of <span className="gold-text-gradient">Elegance</span></>} />
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-foreground/80">
              <p>PrimeStore began with a simple belief: that true luxury lies in the details. Every stitch, every scent, every silhouette tells a story of dedication and artistry.</p>
              <p>We partner with master artisans and world-renowned ateliers to bring you a meticulously curated collection — from hand-tailored garments and Goodyear-welted footwear to skincare infused with rare botanicals and 24k gold.</p>
              <p>Our mission is to make premium, considered design accessible to those who appreciate the finer things, delivered with service that matches the quality of our craft.</p>
            </div>
            <Button onClick={() => navigate({ name: 'shop' })} className="mt-6 rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">Explore Collection <ArrowRight className="h-4 w-4" /></Button>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden rounded-2xl"><Image src="/images/categories/clothes.png" alt="" fill sizes="50vw" className="object-cover" /></div>
            <div className="mt-8 aspect-[3/4] overflow-hidden rounded-2xl"><Image src="/images/categories/cosmetics.png" alt="" fill sizes="50vw" className="object-cover" /></div>
          </motion.div>
        </div>
      </section>

      {/* values */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-20">
          <SectionHeading eyebrow="What We Stand For" title={<>Our <span className="gold-text-gradient">Values</span></>} />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Gem, title: 'Uncompromising Quality', desc: 'Every product is selected for exceptional materials and craftsmanship.' },
              { icon: Leaf, title: 'Responsible Sourcing', desc: 'We partner with ethical suppliers committed to sustainable practices.' },
              { icon: Award, title: 'Curated Excellence', desc: 'A thoughtfully edited collection — only the finest makes the cut.' },
              { icon: Users, title: 'Customer First', desc: 'Personalized service and a seamless experience, always.' },
            ].map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }} className="rounded-2xl border border-border bg-background p-6">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-gold/10"><v.icon className="h-6 w-6 text-gold" /></div>
                <h3 className="mt-4 font-display text-lg font-semibold">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* mission/vision + stats */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-border bg-background p-8">
            <Target className="h-8 w-8 text-gold" />
            <h3 className="mt-4 font-display text-2xl font-bold">Our Mission</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">To redefine accessible luxury by delivering thoughtfully crafted products and an experience that celebrates individuality, quality, and timeless style — empowering our customers to feel extraordinary every day.</p>
          </div>
          <div className="rounded-3xl border border-border bg-background p-8">
            <Eye className="h-8 w-8 text-gold" />
            <h3 className="mt-4 font-display text-2xl font-bold">Our Vision</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">To become the most loved premium lifestyle destination — where fashion, footwear, and beauty converge under one elegant roof, inspiring confidence and refined taste across the globe.</p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-6 rounded-3xl bg-[#0B0B0B] p-8 text-center text-white sm:grid-cols-4">
          {[
            { n: '50K+', l: 'Happy Customers' },
            { n: '500+', l: 'Premium Products' },
            { n: '40+', l: 'Designer Brands' },
            { n: '4.9★', l: 'Average Rating' },
          ].map((s) => (
            <div key={s.l}>
              <div className="font-display text-3xl font-bold text-gold sm:text-4xl">{s.n}</div>
              <div className="mt-1 text-xs text-white/70">{s.l}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
