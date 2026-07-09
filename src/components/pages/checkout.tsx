'use client'

import * as React from 'react'
import Image from 'next/image'
import { ShieldCheck, CreditCard, Wallet, Banknote, ArrowRight, Check, ChevronRight, Lock, Loader2 } from 'lucide-react'
import { useCart, useAuth } from '@/lib/stores'
import { navigate } from '@/lib/router'
import { formatPrice } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { fetchJson } from '@/lib/use-data'
import { submitToFormSubmit, ORDER_HIDDEN_FIELDS } from '@/lib/formsubmit'
import { motion } from 'framer-motion'

const SHIPPING_THRESHOLD = 5000 // Rs. 5,000 — free shipping threshold (PKR)
const SHIPPING_FEE = 250 // Rs. 250 — standard shipping fee (PKR)

// Pakistani cities with their postal codes
const PAK_CITIES: { name: string; zip: string }[] = [
  { name: 'Lahore', zip: '54000' },
  { name: 'Karachi', zip: '74000' },
  { name: 'Islamabad', zip: '44000' },
  { name: 'Rawalpindi', zip: '46000' },
  { name: 'Faisalabad', zip: '38000' },
  { name: 'Multan', zip: '60000' },
  { name: 'Peshawar', zip: '25000' },
  { name: 'Quetta', zip: '87300' },
  { name: 'Hyderabad', zip: '71000' },
  { name: 'Sialkot', zip: '51310' },
  { name: 'Gujranwala', zip: '52250' },
  { name: 'Bahawalpur', zip: '63100' },
]

const PAYMENTS = [
  { id: 'card', label: 'Credit / Debit Card', desc: 'Visa, Mastercard', icon: CreditCard, value: 'Credit Card' },
  { id: 'jazzcash', label: 'JazzCash', desc: 'Mobile wallet', icon: Wallet, value: 'JazzCash' },
  { id: 'easypaisa', label: 'EasyPaisa', desc: 'Mobile wallet', icon: Wallet, value: 'EasyPaisa' },
  { id: 'cod', label: 'Cash on Delivery', desc: 'Pay when you receive', icon: Banknote, value: 'Cash on Delivery' },
]

export function CheckoutPage() {
  const items = useCart((s) => s.items)
  const couponCode = useCart((s) => s.couponCode)
  const clearCart = useCart((s) => s.clearCart)
  const { user } = useAuth()
  const [payment, setPayment] = React.useState('card')
  const [submitting, setSubmitting] = React.useState(false)
  const [form, setForm] = React.useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    country: user?.country || 'Pakistan',
    zip: '',
    notes: '',
  })

  React.useEffect(() => {
    if (user) setForm((f) => ({ ...f, name: user.name, email: user.email, phone: user.phone || '', address: user.address || '', city: user.city || '', country: user.country || 'Pakistan' }))
  }, [user])

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const shipping = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE
  const [discount, setDiscount] = React.useState(0)

  // re-validate coupon on mount
  React.useEffect(() => {
    if (!couponCode) { setDiscount(0); return }
    fetchJson('/api/coupons/validate', { method: 'POST', body: JSON.stringify({ code: couponCode, subtotal }) })
      .then((d) => setDiscount(d.discount))
      .catch(() => { setDiscount(0) })
  }, [couponCode, subtotal])

  const total = Math.max(0, subtotal - discount) + shipping

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Nothing to checkout</h1>
        <p className="mt-2 text-muted-foreground">Your cart is empty.</p>
        <Button onClick={() => navigate({ name: 'shop' })} className="mt-6">Browse Products</Button>
      </div>
    )
  }

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const placeOrder = async () => {
    if (!form.name || !form.email || !form.phone || !form.address || !form.city) {
      toast.error('Please fill in all required fields')
      return
    }
    setSubmitting(true)
    try {
      const orderItems = items.map((i) => ({
        productId: i.productId,
        name: i.name,
        price: i.price,
        qty: i.qty,
        image: i.image,
        size: i.size,
        color: i.color,
      }))
      const paymentMethod = PAYMENTS.find((p) => p.id === payment)?.value || 'Credit Card'
      const d = await fetchJson('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: orderItems,
          shippingAddress: form,
          paymentMethod,
          subtotal,
          discount,
          shipping,
          total,
          couponCode,
        }),
      })
      const orderNumber = d.order.orderNumber

      // ---- Email all order details to the owner via FormSubmit (serverless) ----
      const rs = (n: number) => 'Rs. ' + Math.round(n).toLocaleString('en-US')
      submitToFormSubmit({
        ...ORDER_HIDDEN_FIELDS,
        'Order Number': orderNumber,
        'Full Name': form.name,
        'Email': form.email,
        'Phone Number': form.phone,
        'Street Address': form.address,
        'City': form.city,
        'Country': form.country,
        'ZIP / Postal Code': form.zip || '—',
        'Order Notes': form.notes || '—',
        'Payment Method': paymentMethod,
        'Product Name(s)': items.map((i) => i.name).join(' | '),
        'Quantity': items.map((i) => `${i.qty} × ${i.name}`).join(' | '),
        'Price': items.map((i) => `${rs(i.price * i.qty)} (${rs(i.price)} each)`).join(' | '),
        'Subtotal': rs(subtotal),
        'Discount': discount > 0 ? `${rs(discount)}${couponCode ? ` (${couponCode})` : ''}` : '—',
        'Shipping Cost': shipping === 0 ? 'FREE' : rs(shipping),
        'Total Amount': rs(total),
      })

      clearCart()
      toast.success('Order placed successfully!')
      navigate({ name: 'order-success', order: orderNumber })
    } catch (e: any) {
      toast.error(e.message || 'Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <button onClick={() => navigate({ name: 'cart' })} className="hover:text-gold">Cart</button>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">Checkout</span>
      </nav>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* form */}
        <div className="space-y-6 lg:col-span-2">
          {/* shipping */}
          <section className="rounded-2xl border border-border bg-background p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#0E0E0E] text-xs text-gold">1</span> Shipping Information</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>Full Name *</Label>
                <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="John Doe" className="mt-1" />
              </div>
              <div>
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" className="mt-1" />
              </div>
              <div>
                <Label>Phone *</Label>
                <Input value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+92 3XX XXXXXXX" className="mt-1" />
              </div>
              <div className="sm:col-span-2">
                <Label>Street Address *</Label>
                <Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="House #, Street, Area" className="mt-1" />
              </div>
              <div>
                <Label>City *</Label>
                <Select
                  value={form.city}
                  onValueChange={(v) => {
                    const city = PAK_CITIES.find((c) => c.name === v)
                    setForm((f) => ({ ...f, city: v, zip: city?.zip || f.zip }))
                  }}
                >
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Select city" /></SelectTrigger>
                  <SelectContent>
                    {PAK_CITIES.map((c) => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Country *</Label>
                <Select value={form.country} onValueChange={(v) => set('country', v)}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pakistan">Pakistan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>ZIP / Postal Code</Label>
                <Input value={form.zip} onChange={(e) => set('zip', e.target.value)} placeholder="54000" className="mt-1" />
              </div>
              <div className="sm:col-span-2">
                <Label>Order Notes (optional)</Label>
                <Textarea value={form.notes} onChange={(e) => set('notes', e.target.value)} rows={2} placeholder="Delivery instructions..." className="mt-1" />
              </div>
            </div>
          </section>

          {/* payment */}
          <section className="rounded-2xl border border-border bg-background p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#0E0E0E] text-xs text-gold">2</span> Payment Method</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {PAYMENTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPayment(p.id)}
                  className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${payment === p.id ? 'border-gold bg-gold/5' : 'border-border hover:border-foreground/30'}`}
                >
                  <div className={`grid h-10 w-10 place-items-center rounded-lg ${payment === p.id ? 'bg-gold text-gold-foreground' : 'bg-muted'}`}>
                    <p.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{p.label}</div>
                    <div className="text-xs text-muted-foreground">{p.desc}</div>
                  </div>
                  <div className={`grid h-5 w-5 place-items-center rounded-full border-2 ${payment === p.id ? 'border-gold bg-gold' : 'border-border'}`}>
                    {payment === p.id && <Check className="h-3 w-3 text-gold-foreground" />}
                  </div>
                </button>
              ))}
            </div>

            {payment === 'card' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 grid gap-3 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label>Card Number</Label>
                  <Input placeholder="4242 4242 4242 4242" className="mt-1" />
                </div>
                <div>
                  <Label>Expiry</Label>
                  <Input placeholder="MM / YY" className="mt-1" />
                </div>
                <div>
                  <Label>CVC</Label>
                  <Input placeholder="123" className="mt-1" />
                </div>
                <p className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-muted-foreground"><Lock className="h-3 w-3" /> This is a demo — no real payment is processed.</p>
              </motion.div>
            )}
            {(payment === 'jazzcash' || payment === 'easypaisa') && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 rounded-xl bg-muted/40 p-4">
                <Label>{payment === 'jazzcash' ? 'JazzCash' : 'EasyPaisa'} Mobile Number</Label>
                <Input placeholder="03XX XXXXXXX" className="mt-1" />
                <p className="mt-2 text-[11px] text-muted-foreground">You'll receive a confirmation prompt on your phone (demo only).</p>
              </motion.div>
            )}
          </section>
        </div>

        {/* summary */}
        <div>
          <div className="sticky top-24 rounded-2xl border border-border bg-background p-6">
            <h3 className="font-display text-lg font-bold">Order Summary</h3>
            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={item.image} alt={item.name} fill sizes="56px" className="object-cover" />
                    <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#0E0E0E] text-[10px] font-bold text-white">{item.qty}</span>
                  </div>
                  <div className="flex flex-1 flex-col">
                    <span className="line-clamp-1 text-xs font-semibold">{item.name}</span>
                    <span className="text-[11px] text-muted-foreground">{item.size !== 'One Size' ? item.size : ''} {item.color !== 'Default' ? `· ${item.color}` : ''}</span>
                    <span className="text-xs font-semibold">{formatPrice(item.price * item.qty)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount {couponCode ? `(${couponCode})` : ''}</span><span>−{formatPrice(discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
              <span className="font-display text-lg font-bold">Total</span>
              <span className="font-display text-2xl font-bold">{formatPrice(total)}</span>
            </div>

            <Button onClick={placeOrder} disabled={submitting} className="mt-5 h-12 w-full rounded-full bg-[#0E0E0E] text-white hover:bg-[#1c1c1c]">
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Placing Order...</> : <>Place Order <ArrowRight className="h-4 w-4" /></>}
            </Button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Secure SSL encrypted checkout
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
