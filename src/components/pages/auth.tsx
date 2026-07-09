'use client'

import * as React from 'react'
import Image from 'next/image'
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, Sparkles, ShieldCheck, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/lib/stores'
import { navigate } from '@/lib/router'
import { fetchJson } from '@/lib/use-data'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

export function AuthPage() {
  const [mode, setMode] = React.useState<'login' | 'signup'>('login')
  const [name, setName] = React.useState('')
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [showPw, setShowPw] = React.useState(false)
  const [loading, setLoading] = React.useState(false)
  const { setUser } = useAuth()

  // redirect if already logged in
  React.useEffect(() => {
    fetchJson('/api/auth/me').then((d) => { if (d.user) { setUser(d.user); if (d.user.role === 'ADMIN') navigate({ name: 'admin' }); else navigate({ name: 'account' }) } }).catch(() => {})
  }, [setUser])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup'
      const body = mode === 'login' ? { email, password } : { name, email, password }
      const d = await fetchJson(endpoint, { method: 'POST', body: JSON.stringify(body) })
      setUser(d.user)
      toast.success(mode === 'login' ? `Welcome back, ${d.user.name}!` : `Account created. Welcome, ${d.user.name}!`)
      navigate(d.user.role === 'ADMIN' ? { name: 'admin' } : { name: 'account' })
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (type: 'admin' | 'customer') => {
    if (type === 'admin') { setEmail('admin@primestore.com'); setPassword('admin123') }
    else { setEmail('demo@primestore.com'); setPassword('demo1234') }
    setMode('login')
  }

  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* visual side */}
      <div className="relative hidden overflow-hidden bg-[#0B0B0B] lg:block">
        <Image src="/images/hero/hero-2.png" alt="" fill className="object-cover opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/40 to-black/70" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-white">
          <button onClick={() => navigate({ name: 'home' })} className="font-display text-2xl font-bold">
            <span className="text-white">PRIME</span><span className="gold-text-gradient">STORE</span>
          </button>
          <div>
            <Sparkles className="h-6 w-6 text-gold" />
            <h2 className="mt-4 font-display text-4xl font-bold leading-tight">Step into a world of<br /><span className="gold-text-gradient">refined luxury.</span></h2>
            <p className="mt-4 max-w-md text-sm text-white/70">Join PrimeStore to unlock exclusive offers, track orders, and curate your personal wishlist of premium pieces.</p>
            <div className="mt-8 flex gap-6">
              {[
                { n: '50K+', l: 'Members' },
                { n: '500+', l: 'Products' },
                { n: '4.9★', l: 'Rating' },
              ].map((s) => (
                <div key={s.l}><div className="font-display text-2xl font-bold text-gold">{s.n}</div><div className="text-xs text-white/60">{s.l}</div></div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* form side */}
      <div className="flex items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="lg:hidden mb-8 text-center">
            <button onClick={() => navigate({ name: 'home' })} className="font-display text-2xl font-bold"><span>PRIME</span><span className="gold-text-gradient">STORE</span></button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">{mode === 'login' ? 'Welcome Back' : 'Get Started'}</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{mode === 'login' ? 'Sign in to your account' : 'Create your account'}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{mode === 'login' ? 'Enter your credentials to access your dashboard.' : 'Join us today and enjoy premium shopping.'}</p>

          {/* tabs */}
          <div className="mt-6 grid grid-cols-2 rounded-full border border-border bg-muted/40 p-1">
            <button onClick={() => setMode('login')} className={`rounded-full py-2 text-sm font-semibold transition ${mode === 'login' ? 'bg-[#0E0E0E] text-white' : 'text-muted-foreground'}`}>Sign In</button>
            <button onClick={() => setMode('signup')} className={`rounded-full py-2 text-sm font-semibold transition ${mode === 'signup' ? 'bg-[#0E0E0E] text-white' : 'text-muted-foreground'}`}>Sign Up</button>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'signup' && (
              <div>
                <Label>Full Name</Label>
                <div className="relative mt-1">
                  <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" className="pl-9" required />
                </div>
              </div>
            )}
            <div>
              <Label>Email</Label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9" required />
              </div>
            </div>
            <div>
              <Label>Password</Label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pl-9 pr-10" required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
            </div>

            {mode === 'login' && (
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-muted-foreground"><input type="checkbox" className="accent-gold" /> Remember me</label>
                <button type="button" className="font-medium text-gold hover:underline">Forgot password?</button>
              </div>
            )}

            <Button type="submit" disabled={loading} className="h-12 w-full rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          {/* demo accounts */}
          <div className="mt-6 rounded-xl border border-dashed border-border bg-muted/30 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><ShieldCheck className="h-4 w-4 text-gold" /> Demo Accounts</div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <button onClick={() => fillDemo('admin')} className="rounded-lg border border-border bg-background p-2.5 text-left text-xs transition hover:border-gold">
                <div className="font-semibold">Admin</div>
                <div className="text-muted-foreground">admin@primestore.com</div>
              </button>
              <button onClick={() => fillDemo('customer')} className="rounded-lg border border-border bg-background p-2.5 text-left text-xs transition hover:border-gold">
                <div className="font-semibold">Customer</div>
                <div className="text-muted-foreground">demo@primestore.com</div>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
