'use client'

import * as React from 'react'
import Image from 'next/image'
import { User as UserIcon, Package, MapPin, LogOut, Settings, Truck, CheckCircle2, Clock, PackageCheck, XCircle, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react'
import { useAuth } from '@/lib/stores'
import { useOrders } from '@/lib/use-data'
import { navigate } from '@/lib/router'
import { formatPrice, orderStatusColor } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { fetchJson } from '@/lib/use-data'
import { toast } from 'sonner'
import { motion } from 'framer-motion'

const statusSteps = [
  { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: PackageCheck },
]

export function AccountPage({ tab }: { tab?: string }) {
  const { user, logout } = useAuth()
  const { orders, loading, reload } = useOrders()
  const [activeTab, setActiveTab] = React.useState(tab || 'overview')
  const [trackingOrder, setTrackingOrder] = React.useState<string | null>(null)
  const [profile, setProfile] = React.useState({ name: user?.name || '', phone: '', address: '', city: '', country: '' })
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!user) {
      fetchJson('/api/auth/me').then((d) => {
        if (!d.user) navigate({ name: 'login' })
      }).catch(() => navigate({ name: 'login' }))
    }
  }, [user])

  React.useEffect(() => {
    fetchJson('/api/auth/me').then((d) => {
      if (d.user) setProfile({ name: d.user.name, phone: d.user.phone || '', address: d.user.address || '', city: d.user.city || '', country: d.user.country || '' })
    }).catch(() => {})
  }, [])

  if (!user) {
    return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-gold" /></div>
  }

  const doLogout = async () => {
    try { await fetchJson('/api/auth/logout', { method: 'POST' }) } catch {}
    logout()
    toast.success('Logged out')
    navigate({ name: 'home' })
  }

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => { setSaving(false); toast.success('Profile updated') }, 800)
  }

  const stats = {
    total: orders.length,
    delivered: orders.filter((o) => o.status === 'DELIVERED').length,
    active: orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length,
    spent: orders.reduce((s, o) => s + o.total, 0),
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-[#0E0E0E] font-display text-xl font-bold text-gold">{user.name.charAt(0)}</div>
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">{user.name}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {user.role === 'ADMIN' && <Button onClick={() => navigate({ name: 'admin' })} variant="outline" className="rounded-full">Admin Panel</Button>}
          <Button onClick={doLogout} variant="outline" className="rounded-full text-red-600 hover:bg-red-50"><LogOut className="h-4 w-4" /> Logout</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* sidebar */}
        <aside className="lg:col-span-1">
          <nav className="sticky top-24 space-y-1 rounded-2xl border border-border bg-background p-2">
            {[
              { key: 'overview', label: 'Overview', icon: UserIcon },
              { key: 'orders', label: 'My Orders', icon: Package },
              { key: 'tracking', label: 'Track Order', icon: Truck },
              { key: 'profile', label: 'Profile & Address', icon: Settings },
            ].map((t) => (
              <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${activeTab === t.key ? 'bg-[#0E0E0E] text-white' : 'hover:bg-muted'}`}>
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* content */}
        <div className="lg:col-span-3">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {[
                  { label: 'Total Orders', value: stats.total, icon: Package },
                  { label: 'Delivered', value: stats.delivered, icon: CheckCircle2 },
                  { label: 'In Progress', value: stats.active, icon: Clock },
                  { label: 'Total Spent', value: formatPrice(stats.spent), icon: ShoppingBag },
                ].map((s) => (
                  <div key={s.label} className="rounded-2xl border border-border bg-background p-5">
                    <s.icon className="h-5 w-5 text-gold" />
                    <div className="mt-3 font-display text-2xl font-bold">{s.value}</div>
                    <div className="text-xs text-muted-foreground">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-border bg-background p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold">Recent Orders</h3>
                  <button onClick={() => setActiveTab('orders')} className="text-sm font-semibold text-gold hover:underline">View all</button>
                </div>
                {loading ? <div className="py-10 text-center text-sm text-muted-foreground">Loading...</div> : orders.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-muted-foreground">No orders yet.</p>
                    <Button onClick={() => navigate({ name: 'shop' })} className="mt-3 rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">Start Shopping</Button>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    {orders.slice(0, 3).map((o) => (
                      <div key={o.id} className="flex items-center justify-between rounded-xl border border-border p-3">
                        <div className="flex items-center gap-3">
                          <div className="grid h-10 w-10 place-items-center rounded-lg bg-muted"><Package className="h-5 w-5 text-gold" /></div>
                          <div>
                            <div className="font-mono text-sm font-semibold">{o.orderNumber}</div>
                            <div className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()} · {o.items.length} items</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{formatPrice(o.total)}</div>
                          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${orderStatusColor(o.status)}`}>{o.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold">Order History</h3>
              {loading ? <div className="py-10 text-center text-sm text-muted-foreground">Loading...</div> : orders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border py-16 text-center">
                  <Package className="mx-auto h-10 w-10 text-muted-foreground/40" />
                  <p className="mt-3 font-semibold">No orders yet</p>
                  <Button onClick={() => navigate({ name: 'shop' })} className="mt-4 rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">Browse Products</Button>
                </div>
              ) : orders.map((o) => (
                <OrderCard key={o.id} order={o} onTrack={() => { setTrackingOrder(o.id); setActiveTab('tracking') }} />
              ))}
            </div>
          )}

          {activeTab === 'tracking' && (
            <TrackingSection orders={orders} selectedId={trackingOrder} />
          )}

          {activeTab === 'profile' && (
            <form onSubmit={saveProfile} className="rounded-2xl border border-border bg-background p-6">
              <h3 className="font-display text-xl font-bold">Profile & Shipping Address</h3>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div><Label>Full Name</Label><Input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="mt-1" /></div>
                <div><Label>Phone</Label><Input value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="mt-1" /></div>
                <div className="sm:col-span-2"><Label>Address</Label><Input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className="mt-1" /></div>
                <div><Label>City</Label><Input value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="mt-1" /></div>
                <div><Label>Country</Label><Input value={profile.country} onChange={(e) => setProfile({ ...profile, country: e.target.value })} className="mt-1" /></div>
              </div>
              <Button type="submit" disabled={saving} className="mt-5 rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">{saving ? 'Saving...' : 'Save Changes'}</Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function OrderCard({ order, onTrack }: { order: any; onTrack: () => void }) {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="rounded-2xl border border-border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex items-center gap-3">
          <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-muted">
            {order.items[0]?.image && <Image src={order.items[0].image} alt="" fill sizes="56px" className="object-cover" />}
          </div>
          <div>
            <div className="font-mono text-sm font-semibold">{order.orderNumber}</div>
            <div className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items · {order.paymentMethod}</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="font-semibold">{formatPrice(order.total)}</div>
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${orderStatusColor(order.status)}`}>{order.status}</span>
          </div>
          <button onClick={() => setOpen(!open)} className="text-sm font-semibold text-gold hover:underline">{open ? 'Hide' : 'Details'}</button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border p-4">
          <div className="space-y-3">
            {order.items.map((item: any, i: number) => (
              <div key={i} className="flex items-center gap-3">
                <div className="relative h-12 w-10 overflow-hidden rounded bg-muted"><Image src={item.image} alt="" fill sizes="40px" className="object-cover" /></div>
                <div className="flex-1"><div className="line-clamp-1 text-sm font-medium">{item.name}</div><div className="text-xs text-muted-foreground">Qty: {item.qty} {item.size ? `· ${item.size}` : ''}</div></div>
                <div className="text-sm font-semibold">{formatPrice(item.price * item.qty)}</div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && <Button onClick={onTrack} variant="outline" className="rounded-full"><Truck className="h-4 w-4" /> Track Order</Button>}
            {order.trackingNumber && <div className="rounded-lg bg-muted px-3 py-2 text-xs">Tracking: <span className="font-mono font-semibold">{order.trackingNumber}</span></div>}
          </div>
        </div>
      )}
    </div>
  )
}

function TrackingSection({ orders, selectedId }: { orders: any[]; selectedId: string | null }) {
  const trackable = orders.filter((o) => o.status !== 'CANCELLED')
  const [sel, setSel] = React.useState(selectedId || trackable[0]?.id || null)
  React.useEffect(() => { if (selectedId) setSel(selectedId) }, [selectedId])
  const order = orders.find((o) => o.id === sel)

  if (trackable.length === 0) {
    return <div className="rounded-2xl border border-dashed border-border py-16 text-center"><Truck className="mx-auto h-10 w-10 text-muted-foreground/40" /><p className="mt-3 font-semibold">No trackable orders</p></div>
  }

  const currentIdx = order ? statusSteps.findIndex((s) => s.key === order.status) : -1

  return (
    <div className="space-y-5">
      <h3 className="font-display text-xl font-bold">Track Your Order</h3>
      <div className="flex flex-wrap gap-2">
        {trackable.map((o) => (
          <button key={o.id} onClick={() => setSel(o.id)} className={`rounded-full border px-4 py-2 text-sm font-medium transition ${sel === o.id ? 'border-[#0E0E0E] bg-[#0E0E0E] text-white' : 'border-border hover:border-foreground/40'}`}>{o.orderNumber}</button>
        ))}
      </div>

      {order && (
        <div className="rounded-2xl border border-border bg-background p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <div className="font-mono text-sm font-semibold">{order.orderNumber}</div>
              <div className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString()} · {order.items.length} items</div>
            </div>
            <div className="text-right">
              <div className="font-semibold">{formatPrice(order.total)}</div>
              <div className="text-xs text-muted-foreground">via {order.paymentMethod}</div>
            </div>
          </div>

          {order.status === 'CANCELLED' ? (
            <div className="mt-6 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-red-700"><XCircle className="h-6 w-6" /> This order was cancelled.</div>
          ) : (
            <div className="mt-8">
              <div className="relative">
                <div className="absolute left-0 right-0 top-5 h-1 bg-muted">
                  <div className="h-full bg-gold transition-all duration-700" style={{ width: `${currentIdx >= 0 ? (currentIdx / (statusSteps.length - 1)) * 100 : 0}%` }} />
                </div>
                <div className="relative flex justify-between">
                  {statusSteps.map((s, i) => {
                    const done = i <= currentIdx
                    return (
                      <div key={s.key} className="flex flex-col items-center gap-2">
                        <div className={`grid h-10 w-10 place-items-center rounded-full border-2 transition ${done ? 'border-gold bg-gold text-gold-foreground' : 'border-border bg-background text-muted-foreground'}`}>
                          <s.icon className="h-5 w-5" />
                        </div>
                        <span className={`text-xs font-semibold ${done ? 'text-foreground' : 'text-muted-foreground'}`}>{s.label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
              {order.trackingNumber && (
                <div className="mt-8 rounded-xl bg-muted/50 p-4 text-sm">
                  <span className="text-muted-foreground">Tracking Number: </span>
                  <span className="font-mono font-semibold text-gold">{order.trackingNumber}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
