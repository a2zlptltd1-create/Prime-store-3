'use client'

import * as React from 'react'
import Image from 'next/image'
import { Heart, ShoppingBag, Search, User, Menu, X, Sun, Moon, Home as HomeIcon, LayoutGrid, Phone, Info, ShieldCheck, LogOut, Package } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useCart, useWishlist, useAuth } from '@/lib/stores'
import { navigate, useRouter } from '@/lib/router'
import { useCategories } from '@/lib/use-data'
import { fetchJson } from '@/lib/use-data'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet'
import { motion, AnimatePresence } from 'framer-motion'

const navLinks = [
  { label: 'Home', route: { name: 'home' as const } },
  { label: 'Shop', route: { name: 'shop' as const } },
  { label: 'About', route: { name: 'about' as const } },
  { label: 'Contact', route: { name: 'contact' as const } },
]

export function Header() {
  const { route } = useRouter()
  const cartCount = useCart((s) => s.count())
  const wishlistCount = useWishlist((s) => s.ids.length)
  const { user, logout } = useAuth()
  const categories = useCategories()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const [mobileOpen, setMobileOpen] = React.useState(false)

  React.useEffect(() => setMounted(true), [])
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isActive = (name: string) => route.name === name

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-[#0E0E0E] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-x-6 px-4 py-2 text-[11px] tracking-wide">
          <span className="hidden sm:inline">✦ Free express shipping over Rs. 5,000</span>
          <span className="text-gold">Use code <strong className="font-semibold">WELCOME20</strong> for 20% off your first order</span>
          <span className="hidden sm:inline">✦ Easy 30-day returns</span>
        </div>
      </div>

      <header className={classNames(
        'sticky top-0 z-50 w-full border-b transition-all duration-300',
        scrolled ? 'glass border-border shadow-sm' : 'bg-background border-transparent'
      )}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          {/* Left: mobile menu + logo */}
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button className="grid h-10 w-10 place-items-center rounded-lg hover:bg-muted lg:hidden" aria-label="Menu">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] p-0">
                <MobileNav categories={categories} onClose={() => setMobileOpen(false)} user={user} onLogout={logout} />
              </SheetContent>
            </Sheet>

            <button onClick={() => navigate({ name: 'home' })} className="flex items-center gap-2" aria-label="PrimeStore home">
              <Image src="/primestore-icon.svg" alt="PrimeStore" width={34} height={34} priority />
              <span className="font-display text-xl font-bold tracking-tight">
                <span className="text-foreground">PRIME</span><span className="gold-text-gradient">STORE</span>
              </span>
            </button>
          </div>

          {/* Center: nav (desktop) */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((l) => (
              <button
                key={l.label}
                onClick={() => navigate(l.route)}
                className={classNames(
                  'relative rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive(l.route.name) ? 'text-gold' : 'text-foreground/80 hover:text-foreground'
                )}
              >
                {l.label}
                {isActive(l.route.name) && (
                  <motion.span layoutId="nav-underline" className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gold" />
                )}
              </button>
            ))}
            {/* Categories dropdown */}
            <CategoriesMenu categories={categories} />
          </nav>

          {/* Right: actions */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-lg hover:bg-muted"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="hidden h-10 w-10 place-items-center rounded-lg hover:bg-muted sm:grid"
              aria-label="Toggle theme"
            >
              {mounted && theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              onClick={() => navigate({ name: 'wishlist' })}
              className="relative grid h-10 w-10 place-items-center rounded-lg hover:bg-muted"
              aria-label="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-bold text-gold-foreground">{wishlistCount}</span>
              )}
            </button>

            <button
              onClick={() => navigate(user ? { name: 'account' } : { name: 'login' })}
              className="grid h-10 w-10 place-items-center rounded-lg hover:bg-muted"
              aria-label="Account"
            >
              <User className="h-5 w-5" />
            </button>

            <button
              onClick={() => navigate({ name: 'cart' })}
              className="relative grid h-10 w-10 place-items-center rounded-lg hover:bg-muted"
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#0E0E0E] px-1 text-[9px] font-bold text-white">{cartCount}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} categories={categories} />
    </>
  )
}

function CategoriesMenu({ categories }: { categories: any[] }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:text-foreground">
        Categories
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.18 }}
            className="absolute left-1/2 top-full z-50 w-[440px] -translate-x-1/2 pt-2"
          >
            <div className="overflow-hidden rounded-2xl border border-border bg-popover p-2 shadow-luxe">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => navigate({ name: 'category', slug: c.slug })}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-left transition hover:bg-muted"
                >
                  <div className="h-12 w-12 overflow-hidden rounded-lg bg-muted">
                    {c.image && <img src={c.image} alt={c.name} className="h-full w-full object-cover" />}
                  </div>
                  <div>
                    <div className="text-sm font-semibold">{c.name}</div>
                    <div className="text-xs text-muted-foreground line-clamp-1">{c.description}</div>
                  </div>
                </button>
              ))}
              <button
                onClick={() => navigate({ name: 'shop' })}
                className="mt-1 flex w-full items-center gap-2 rounded-xl border border-dashed border-border p-3 text-sm font-medium text-gold transition hover:bg-muted"
              >
                <LayoutGrid className="h-4 w-4" /> View all products
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MobileNav({ categories, onClose, user, onLogout }: { categories: any[]; onClose: () => void; user: any; onLogout: () => void }) {
  const links = [
    { label: 'Home', icon: HomeIcon, route: { name: 'home' as const } },
    { label: 'Shop All', icon: LayoutGrid, route: { name: 'shop' as const } },
    { label: 'About Us', icon: Info, route: { name: 'about' as const } },
    { label: 'Contact', icon: Phone, route: { name: 'contact' as const } },
  ]
  const doLogout = async () => {
    try { await fetchJson('/api/auth/logout', { method: 'POST' }) } catch {}
    onLogout()
    toast.success('Logged out')
    onClose()
    navigate({ name: 'home' })
  }
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b p-4">
        <span className="font-display text-lg font-bold"><span>PRIME</span><span className="gold-text-gradient">STORE</span></span>
        <SheetClose asChild><button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-muted"><X className="h-5 w-5" /></button></SheetClose>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {links.map((l) => (
          <button key={l.label} onClick={() => { onClose(); navigate(l.route) }} className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium hover:bg-muted">
            <l.icon className="h-4 w-4 text-gold" /> {l.label}
          </button>
        ))}
        <div className="mt-2 px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Categories</div>
        {categories.map((c) => (
          <button key={c.id} onClick={() => { onClose(); navigate({ name: 'category', slug: c.slug }) }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted">
            <div className="h-7 w-7 overflow-hidden rounded-md bg-muted"><img src={c.image} alt="" className="h-full w-full object-cover" /></div>
            {c.name}
          </button>
        ))}
      </div>
      <div className="border-t p-3">
        {user ? (
          <div className="flex flex-col gap-1">
            <div className="px-3 py-2 text-sm">
              <div className="font-semibold">{user.name}</div>
              <div className="text-xs text-muted-foreground">{user.email}</div>
            </div>
            <button onClick={() => { onClose(); navigate({ name: 'account' }) }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted"><Package className="h-4 w-4 text-gold" /> My Account</button>
            {user.role === 'ADMIN' && <button onClick={() => { onClose(); navigate({ name: 'admin' }) }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted"><ShieldCheck className="h-4 w-4 text-gold" /> Admin Panel</button>}
            <button onClick={doLogout} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</button>
          </div>
        ) : (
          <button onClick={() => { onClose(); navigate({ name: 'login' }) }} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0E0E0E] py-3 text-sm font-semibold text-white">
            <User className="h-4 w-4" /> Login / Sign up
          </button>
        )}
      </div>
    </div>
  )
}

function SearchOverlay({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: any[] }) {
  const [q, setQ] = React.useState('')
  const inputRef = React.useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 80)
    else setQ('')
  }, [open])

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (q.trim()) {
      navigate({ name: 'shop', q: q.trim() })
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] bg-background/80 backdrop-blur"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="mx-auto mt-24 max-w-2xl px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <form onSubmit={submit} className="flex items-center gap-2 rounded-2xl border border-border bg-background p-2 shadow-luxe">
              <Search className="ml-2 h-5 w-5 text-muted-foreground" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search for products, categories..."
                className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
              <button type="submit" className="rounded-xl bg-[#0E0E0E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1c1c1c]">Search</button>
              <button type="button" onClick={onClose} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-muted"><X className="h-5 w-5" /></button>
            </form>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-xs text-muted-foreground">Trending:</span>
              {['Blazer', 'Heels', 'Perfume', 'Sneakers', 'Lipstick'].map((t) => (
                <button key={t} onClick={() => { setQ(t); }} className="rounded-full border border-border bg-background px-3 py-1 text-xs hover:border-gold hover:text-gold">{t}</button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function classNames(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}
