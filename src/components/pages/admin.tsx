'use client'

import * as React from 'react'
import { LayoutDashboard, Package, ShoppingCart, Users, TrendingUp, DollarSign, Plus, Pencil, Trash2, X, Loader2, ShieldCheck, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useAuth } from '@/lib/stores'
import { useProducts, useCategories, fetchJson } from '@/lib/use-data'
import { navigate } from '@/lib/router'
import { formatPrice, orderStatusColor } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import type { Product } from '@/lib/types'

export function AdminPage({ tab }: { tab?: string }) {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = React.useState(tab || 'dashboard')
  const [authChecked, setAuthChecked] = React.useState(false)
  const [isAdmin, setIsAdmin] = React.useState(false)

  React.useEffect(() => {
    fetchJson('/api/auth/me').then((d) => {
      if (d.user?.role === 'ADMIN') { setIsAdmin(true); if (!user) useAuth.setState({ user: d.user }) }
      else navigate({ name: 'login' })
      setAuthChecked(true)
    }).catch(() => { navigate({ name: 'login' }); setAuthChecked(true) })
  }, [user])

  if (!authChecked) return <div className="grid min-h-[60vh] place-items-center"><Loader2 className="h-6 w-6 animate-spin text-gold" /></div>
  if (!isAdmin) return null

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-gold/10"><ShieldCheck className="h-6 w-6 text-gold" /></div>
        <div>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Manage products, orders, and users</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <aside className="lg:col-span-1">
          <nav className="sticky top-24 space-y-1 rounded-2xl border border-border bg-background p-2">
            {[
              { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { key: 'products', label: 'Products', icon: Package },
              { key: 'orders', label: 'Orders', icon: ShoppingCart },
              { key: 'users', label: 'Users', icon: Users },
            ].map((t) => (
              <button key={t.key} onClick={() => setActiveTab(t.key)} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${activeTab === t.key ? 'bg-[#0E0E0E] text-white' : 'hover:bg-muted'}`}>
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-4">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'products' && <ProductsManager />}
          {activeTab === 'orders' && <OrdersManager />}
          {activeTab === 'users' && <UsersManager />}
        </div>
      </div>
    </div>
  )
}

function Dashboard() {
  const [data, setData] = React.useState<any>(null)
  React.useEffect(() => { fetchJson('/api/admin/stats').then(setData).catch(() => {}) }, [])
  if (!data) return <div className="grid h-64 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-gold" /></div>

  const cards = [
    { label: 'Total Revenue', value: formatPrice(data.stats.revenue), icon: DollarSign, change: '+12.5%', up: true },
    { label: 'Orders', value: data.stats.orderCount, icon: ShoppingCart, change: '+8.2%', up: true },
    { label: 'Products', value: data.stats.productCount, icon: Package, change: '+3.1%', up: true },
    { label: 'Customers', value: data.stats.userCount, icon: Users, change: '-1.4%', up: false },
  ]

  const maxSale = Math.max(...data.sales.map((s: any) => s.total), 1)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-border bg-background p-5">
            <div className="flex items-center justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-gold/10"><c.icon className="h-5 w-5 text-gold" /></div>
              <span className={`flex items-center gap-0.5 text-xs font-semibold ${c.up ? 'text-emerald-600' : 'text-red-600'}`}>
                {c.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{c.change}
              </span>
            </div>
            <div className="mt-3 font-display text-2xl font-bold">{c.value}</div>
            <div className="text-xs text-muted-foreground">{c.label}</div>
          </div>
        ))}
      </div>

      {/* sales chart */}
      <div className="rounded-2xl border border-border bg-background p-6">
        <h3 className="flex items-center gap-2 font-display text-lg font-bold"><TrendingUp className="h-5 w-5 text-gold" /> Sales (Last 7 Days)</h3>
        <div className="mt-6 flex h-48 items-end justify-between gap-2">
          {data.sales.map((s: any, i: number) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(s.total / maxSale) * 100}%` }}
                  transition={{ duration: 0.6, delay: i * 0.05 }}
                  className="w-full rounded-t-md bg-gradient-to-t from-gold/40 to-gold"
                  style={{ minHeight: s.total > 0 ? '8px' : '2px' }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">{s.label}</span>
              <span className="text-[10px] font-semibold tabular-nums">{s.total}</span>
            </div>
          ))}
        </div>
      </div>

      {/* order status + recent */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-background p-6">
          <h3 className="font-display text-lg font-bold">Orders by Status</h3>
          <div className="mt-4 space-y-3">
            {data.statusCounts.map((s: any) => (
              <div key={s.status} className="flex items-center justify-between">
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${orderStatusColor(s.status)}`}>{s.status}</span>
                <span className="font-semibold tabular-nums">{s._count}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-background p-6">
          <h3 className="font-display text-lg font-bold">Recent Orders</h3>
          <div className="mt-4 space-y-3">
            {data.recentOrders.map((o: any) => (
              <div key={o.id} className="flex items-center justify-between text-sm">
                <div>
                  <div className="font-mono font-semibold">{o.orderNumber}</div>
                  <div className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{formatPrice(o.total)}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${orderStatusColor(o.status)}`}>{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProductsManager() {
  const { products, loading } = useProducts({ limit: 100 })
  const categories = useCategories()
  const [editing, setEditing] = React.useState<Product | null>(null)
  const [open, setOpen] = React.useState(false)
  const [q, setQ] = React.useState('')

  const filtered = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()))

  const onDelete = async (id: string) => {
    if (!confirm('Delete this product?')) return
    try {
      await fetchJson(`/api/products/${id}`, { method: 'DELETE' })
      toast.success('Product deleted')
      // refresh
      window.location.reload()
    } catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold">Products ({filtered.length})</h3>
        <div className="flex gap-2">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="h-9 w-44" />
          <Button onClick={() => { setEditing(null); setOpen(true) }} className="rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]"><Plus className="h-4 w-4" /> Add</Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Loading...</td></tr> :
             filtered.map((p) => (
              <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-10 w-9 overflow-hidden rounded bg-muted"><img src={p.images[0]} alt="" className="h-full w-full object-cover" /></div>
                    <div className="line-clamp-1 font-medium">{p.name}</div>
                  </div>
                </td>
                <td className="p-3 capitalize text-muted-foreground">{p.category?.name || '—'}</td>
                <td className="p-3 font-semibold">{formatPrice(p.price)}</td>
                <td className="p-3 tabular-nums">{p.stock}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    {p.featured && <Badge className="bg-gold/15 text-gold">Featured</Badge>}
                    {p.newArrival && <Badge variant="secondary">New</Badge>}
                  </div>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => { setEditing(p); setOpen(true) }} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-muted"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => onDelete(p.id)} className="grid h-8 w-8 place-items-center rounded-lg text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ProductDialog open={open} onOpenChange={setOpen} product={editing} categories={categories} />
    </div>
  )
}

function ProductDialog({ open, onOpenChange, product, categories }: { open: boolean; onOpenChange: (v: boolean) => void; product: Product | null; categories: any[] }) {
  const [form, setForm] = React.useState<any>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (product) {
      setForm({
        name: product.name, description: product.description, price: product.price,
        compareAtPrice: product.compareAtPrice || '', categoryId: product.categoryId,
        images: product.images.join('\n'), sizes: product.sizes.join(','),
        colors: product.colors.map((c) => `${c.name}:${c.hex}`).join(','),
        stock: product.stock, sku: product.sku || '', featured: product.featured, newArrival: product.newArrival,
      })
    } else {
      setForm({ name: '', description: '', price: '', compareAtPrice: '', categoryId: categories[0]?.id || '', images: '', sizes: 'S,M,L', colors: 'Black:#0E0E0E', stock: 10, sku: '', featured: false, newArrival: false })
    }
  }, [product, categories, open])

  const save = async () => {
    if (!form.name || !form.price || !form.categoryId) { toast.error('Name, price and category required'); return }
    setSaving(true)
    const body = {
      ...form,
      price: parseFloat(form.price),
      compareAtPrice: form.compareAtPrice ? parseFloat(form.compareAtPrice) : null,
      stock: parseInt(form.stock || '0'),
      images: form.images.split('\n').map((s: string) => s.trim()).filter(Boolean),
      sizes: form.sizes.split(',').map((s: string) => s.trim()).filter(Boolean),
      colors: form.colors.split(',').map((s: string) => { const [name, hex] = s.split(':').map((x) => x.trim()); return { name, hex: hex || '#000' } }).filter((c: any) => c.name),
    }
    try {
      if (product) {
        await fetchJson(`/api/products/${product.id}`, { method: 'PUT', body: JSON.stringify(body) })
        toast.success('Product updated')
      } else {
        await fetchJson('/api/products', { method: 'POST', body: JSON.stringify(body) })
        toast.success('Product created')
      }
      onOpenChange(false)
      window.location.reload()
    } catch (e: any) { toast.error(e.message) } finally { setSaving(false) }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader><DialogTitle>{product ? 'Edit Product' : 'Add Product'}</DialogTitle></DialogHeader>
        <div className="grid gap-4 py-2">
          <div><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
          <div><Label>Description</Label><Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="mt-1" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Price (Rs.)</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1" /></div>
            <div><Label>Compare At (Rs.)</Label><Input type="number" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} className="mt-1" /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Category</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="mt-1" /></div>
          </div>
          <div><Label>Images (one URL per line)</Label><Textarea value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} rows={3} placeholder="/images/products/clothes-1.png" className="mt-1 font-mono text-xs" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Sizes (comma)</Label><Input value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} className="mt-1" /></div>
            <div><Label>Colors (name:hex, comma)</Label><Input value={form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} className="mt-1 font-mono text-xs" /></div>
          </div>
          <div><Label>SKU</Label><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="mt-1" /></div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-gold" /> Featured</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.newArrival} onChange={(e) => setForm({ ...form, newArrival: e.target.checked })} className="accent-gold" /> New Arrival</label>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={save} disabled={saving} className="bg-[#0E0E0E] hover:bg-[#1c1c1c]">{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function OrdersManager() {
  const [orders, setOrders] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const load = React.useCallback(() => {
    setLoading(true)
    fetchJson('/api/orders?all=true').then((d) => setOrders(d.orders)).catch(() => setOrders([])).finally(() => setLoading(false))
  }, [])
  React.useEffect(() => { load() }, [load])

  const updateStatus = async (id: string, status: string) => {
    try {
      await fetchJson(`/api/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
      toast.success('Order updated')
      load()
    } catch (e: any) { toast.error(e.message) }
  }

  return (
    <div className="space-y-4">
      <h3 className="font-display text-xl font-bold">Orders ({orders.length})</h3>
      <div className="overflow-x-auto rounded-2xl border border-border bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Date</th><th className="p-3">Total</th><th className="p-3">Payment</th><th className="p-3">Status</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Loading...</td></tr> :
             orders.map((o) => (
              <tr key={o.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                <td className="p-3 font-mono font-semibold">{o.orderNumber}</td>
                <td className="p-3">{o.shippingAddress?.name || o.user?.email || o.guestEmail || '—'}</td>
                <td className="p-3 text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="p-3 font-semibold">{formatPrice(o.total)}</td>
                <td className="p-3 text-muted-foreground">{o.paymentMethod}</td>
                <td className="p-3">
                  <Select defaultValue={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                    <SelectTrigger className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function UsersManager() {
  const [users, setUsers] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  React.useEffect(() => { fetchJson('/api/admin/users').then((d) => setUsers(d.users)).catch(() => {}).finally(() => setLoading(false)) }, [])

  return (
    <div className="space-y-4">
      <h3 className="font-display text-xl font-bold">Users ({users.length})</h3>
      <div className="overflow-x-auto rounded-2xl border border-border bg-background">
        <table className="w-full text-sm">
          <thead className="border-b border-border bg-muted/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Role</th><th className="p-3">Location</th><th className="p-3">Orders</th><th className="p-3">Joined</th></tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">Loading...</td></tr> :
             users.map((u) => (
              <tr key={u.id} className="border-b border-border last:border-0 hover:bg-muted/30">
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3 text-muted-foreground">{u.email}</td>
                <td className="p-3"><Badge variant={u.role === 'ADMIN' ? 'default' : 'secondary'}>{u.role}</Badge></td>
                <td className="p-3 text-muted-foreground">{[u.city, u.country].filter(Boolean).join(', ') || '—'}</td>
                <td className="p-3 tabular-nums">{u._count?.orders || 0}</td>
                <td className="p-3 text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
