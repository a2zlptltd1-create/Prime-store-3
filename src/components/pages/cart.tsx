'use client'

import * as React from 'react'
import Image from 'next/image'
import { Minus, Plus, Trash2, ShoppingBag, Tag, ArrowRight, X, ChevronRight } from 'lucide-react'
import { useCart } from '@/lib/stores'
import { navigate } from '@/lib/router'
import { formatPrice } from '@/lib/format'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { fetchJson } from '@/lib/use-data'
import { motion, AnimatePresence } from 'framer-motion'

const SHIPPING_THRESHOLD = 5000 // Rs. 5,000 — free shipping threshold (PKR)
const SHIPPING_FEE = 250 // Rs. 250 — standard shipping fee (PKR)

export function CartPage() {
  const items = useCart((s) => s.items)
  const updateQty = useCart((s) => s.updateQty)
  const removeItem = useCart((s) => s.removeItem)
  const couponCode = useCart((s) => s.couponCode)
  const setCoupon = useCart((s) => s.setCoupon)
  const [code, setCode] = React.useState('')
  const [discount, setDiscount] = React.useState(0)
  const [appliedCode, setAppliedCode] = React.useState<string | null>(couponCode)
  const [validating, setValidating] = React.useState(false)

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const shipping = subtotal >= SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE
  const total = Math.max(0, subtotal - discount) + shipping

  const applyCoupon = async () => {
    if (!code.trim()) return
    setValidating(true)
    try {
      const d = await fetchJson('/api/coupons/validate', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim(), subtotal }),
      })
      setDiscount(d.discount)
      setAppliedCode(d.coupon.code)
      setCoupon(d.coupon.code)
      toast.success(`Coupon applied: ${d.coupon.code}`, { description: `You saved ${formatPrice(d.discount)}` })
    } catch (e: any) {
      toast.error(e.message || 'Invalid coupon')
      setDiscount(0)
      setAppliedCode(null)
      setCoupon(null)
    } finally {
      setValidating(false)
    }
  }

  const removeCoupon = () => {
    setDiscount(0); setAppliedCode(null); setCoupon(null); setCode('')
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-muted">
          <ShoppingBag className="h-9 w-9 text-muted-foreground" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Looks like you haven't added anything yet. Let's fix that.</p>
        <Button onClick={() => navigate({ name: 'shop' })} className="mt-6 rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">
          Continue Shopping <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 lg:py-12">
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-muted-foreground">
        <button onClick={() => navigate({ name: 'home' })} className="hover:text-gold">Home</button>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">Cart</span>
      </nav>
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Shopping Cart</h1>
      <p className="mt-1 text-muted-foreground">{items.length} {items.length === 1 ? 'item' : 'items'} in your cart</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* items */}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {items.map((item) => (
                <motion.div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex gap-4 rounded-2xl border border-border bg-background p-4"
                >
                  <button onClick={() => navigate({ name: 'product', slug: item.slug })} className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                  </button>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <div>
                        <button onClick={() => navigate({ name: 'product', slug: item.slug })} className="text-left font-display text-sm font-semibold hover:text-gold sm:text-base">{item.name}</button>
                        <div className="mt-1 flex flex-wrap gap-2 text-xs text-muted-foreground">
                          {item.size !== 'One Size' && <span>Size: {item.size}</span>}
                          {item.color !== 'Default' && <span>Color: {item.color}</span>}
                        </div>
                      </div>
                      <button onClick={() => { removeItem(item.productId, item.size, item.color); toast('Item removed') }} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition hover:bg-red-50 hover:text-red-600" aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-border">
                        <button onClick={() => updateQty(item.productId, item.size, item.color, item.qty - 1)} className="grid h-9 w-9 place-items-center rounded-l-full hover:bg-muted" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-9 text-center text-sm font-semibold tabular-nums">{item.qty}</span>
                        <button onClick={() => updateQty(item.productId, item.size, item.color, item.qty + 1)} className="grid h-9 w-9 place-items-center rounded-r-full hover:bg-muted" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">{formatPrice(item.price * item.qty)}</div>
                        <div className="text-xs text-muted-foreground">{formatPrice(item.price)} each</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <button onClick={() => navigate({ name: 'shop' })} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-gold">
            <ArrowRight className="h-4 w-4 rotate-180" /> Continue shopping
          </button>
        </div>

        {/* summary */}
        <div>
          <div className="sticky top-24 rounded-2xl border border-border bg-background p-6">
            <h3 className="font-display text-lg font-bold">Order Summary</h3>

            {/* coupon */}
            <div className="mt-4">
              {appliedCode ? (
                <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                  <div className="flex items-center gap-2 text-sm">
                    <Tag className="h-4 w-4 text-emerald-600" />
                    <span className="font-semibold text-emerald-700">{appliedCode}</span>
                    <span className="text-emerald-600">−{formatPrice(discount)}</span>
                  </div>
                  <button onClick={removeCoupon} className="text-emerald-700 hover:text-emerald-900"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                      placeholder="Coupon code"
                      className="h-10 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-sm uppercase outline-none focus:border-gold"
                    />
                  </div>
                  <Button onClick={applyCoupon} disabled={validating} variant="outline" className="h-10">Apply</Button>
                </div>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="text-[11px] text-muted-foreground">Try:</span>
                {['PRIME10', 'WELCOME20', 'FLAT500'].map((c) => (
                  <button key={c} onClick={() => setCode(c)} className="rounded border border-dashed border-border px-1.5 py-0.5 text-[10px] font-mono text-gold hover:bg-muted">{c}</button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">{formatPrice(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>−{formatPrice(discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span className="font-medium">{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
              {shipping > 0 && (
                <div className="rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
                  Add {formatPrice(SHIPPING_THRESHOLD - subtotal)} more for free shipping
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="font-display text-lg font-bold">Total</span>
              <span className="font-display text-2xl font-bold">{formatPrice(total)}</span>
            </div>

            <Button onClick={() => navigate({ name: 'checkout' })} className="mt-5 h-12 w-full rounded-full bg-[#0E0E0E] text-white hover:bg-[#1c1c1c]">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="mt-3 text-center text-[11px] text-muted-foreground">Secure checkout · Multiple payment options</p>
          </div>
        </div>
      </div>
    </div>
  )
}
