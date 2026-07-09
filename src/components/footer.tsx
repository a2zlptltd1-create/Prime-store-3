'use client'

import * as React from 'react'
import { Instagram, Facebook, Twitter, Youtube, Mail, Phone, MapPin, Send, ShieldCheck, Truck, RefreshCw, Headset } from 'lucide-react'
import { navigate } from '@/lib/router'
import { toast } from 'sonner'

export function Footer() {
  const [email, setEmail] = React.useState('')
  const subscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    toast.success('Thanks for subscribing! Check your inbox for 10% off.')
    setEmail('')
  }

  const cols = [
    {
      title: 'Shop',
      links: [
        { label: 'All Products', route: { name: 'shop' as const } },
        { label: 'Clothes', route: { name: 'category', slug: 'clothes' } as const },
        { label: 'Shoes', route: { name: 'category', slug: 'shoes' } as const },
        { label: 'Cosmetics', route: { name: 'category', slug: 'cosmetics' } as const },
        { label: 'Wishlist', route: { name: 'wishlist' as const } },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About Us', route: { name: 'about' as const } },
        { label: 'Contact', route: { name: 'contact' as const } },
        { label: 'My Account', route: { name: 'account' as const } },
        { label: 'Order Tracking', route: { name: 'account', tab: 'orders' } as const },
      ],
    },
    {
      title: 'Help',
      links: [
        { label: 'Shipping & Returns', route: { name: 'about' as const } },
        { label: 'Size Guide', route: { name: 'about' as const } },
        { label: 'FAQs', route: { name: 'contact' as const } },
        { label: 'Track Order', route: { name: 'account', tab: 'orders' } as const },
      ],
    },
  ]

  return (
    <footer className="mt-auto border-t border-border bg-[#0B0B0B] text-zinc-300">
      {/* feature strip */}
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 md:grid-cols-4 lg:px-6">
          {[
            { icon: Truck, title: 'Free Shipping', desc: 'On orders over Rs. 5,000' },
            { icon: RefreshCw, title: 'Easy Returns', desc: '30-day return policy' },
            { icon: ShieldCheck, title: 'Secure Payment', desc: 'Encrypted checkout' },
            { icon: Headset, title: '24/7 Support', desc: 'Dedicated assistance' },
          ].map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-full border border-gold/30 bg-gold/10">
                <f.icon className="h-5 w-5 text-gold" />
              </div>
              <div>
                <div className="text-sm font-semibold text-white">{f.title}</div>
                <div className="text-xs text-zinc-400">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* main footer */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-5 lg:px-6">
        <div className="lg:col-span-2">
          <button onClick={() => navigate({ name: 'home' })} className="font-display text-2xl font-bold">
            <span className="text-white">PRIME</span><span className="gold-text-gradient">STORE</span>
          </button>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-zinc-400">
            PrimeStore is a premium destination for designer clothing, luxury footwear, and high-end cosmetics — curated for those who appreciate craftsmanship and timeless elegance.
          </p>
          <form onSubmit={subscribe} className="mt-5 flex max-w-sm items-center gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="h-11 w-full rounded-full border border-white/15 bg-white/5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-gold"
              />
            </div>
            <button type="submit" className="grid h-11 w-11 place-items-center rounded-full bg-gold text-gold-foreground transition hover:opacity-90" aria-label="Subscribe">
              <Send className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-5 flex gap-2">
            {[Instagram, Facebook, Twitter, Youtube].map((Icon, i) => (
              <a key={i} href="#" onClick={(e) => e.preventDefault()} className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-zinc-400 transition hover:border-gold hover:text-gold">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {cols.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <button onClick={() => navigate(l.route as any)} className="text-sm text-zinc-400 transition hover:text-gold">{l.label}</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* contact + payments */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-gold" /> 12 Gulberg Avenue, Lahore, Pakistan</span>
            <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-gold" /> +92 300 1234567</span>
            <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-gold" /> hello@primestore.com</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {['JazzCash', 'EasyPaisa', 'VISA', 'Mastercard', 'COD'].map((p) => (
              <span key={p} className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-zinc-300">{p}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-zinc-500 sm:flex-row lg:px-6">
          <span>© {new Date().getFullYear()} PrimeStore. All rights reserved.</span>
          <span className="flex gap-4">
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-gold">Privacy Policy</a>
            <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-gold">Terms of Service</a>
          </span>
        </div>
      </div>
    </footer>
  )
}
