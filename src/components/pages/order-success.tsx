'use client'

import * as React from 'react'
import { CheckCircle2, Package, ArrowRight, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { navigate } from '@/lib/router'
import { motion } from 'framer-motion'

export function OrderSuccessPage({ orderNumber }: { orderNumber?: string }) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center lg:py-24">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-50"
      >
        <CheckCircle2 className="h-11 w-11 text-emerald-600" />
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">Thank You for Your Order!</h1>
        <p className="mt-3 text-muted-foreground">
          Your order has been placed successfully. A confirmation email is on its way.
        </p>

        {orderNumber && (
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-5 py-2.5">
            <Package className="h-4 w-4 text-gold" />
            <span className="text-sm">Order Number: <span className="font-mono font-bold text-gold">{orderNumber}</span></span>
          </div>
        )}

        <div className="mt-8 rounded-2xl border border-border bg-background p-6 text-left">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold"><Truck className="h-5 w-5 text-gold" /> What's Next?</h3>
          <ol className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#0E0E0E] text-xs text-gold">1</span> <span><strong>Order Confirmed</strong> — We've received your order and are preparing it.</span></li>
            <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-muted text-xs">2</span> <span className="text-muted-foreground">Quality check & packaging</span></li>
            <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-muted text-xs">3</span> <span className="text-muted-foreground">Shipped — you'll receive a tracking number</span></li>
            <li className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-muted text-xs">4</span> <span className="text-muted-foreground">Delivered to your doorstep</span></li>
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={() => navigate({ name: 'account', tab: 'orders' })} className="rounded-full bg-[#0E0E0E] hover:bg-[#1c1c1c]">
            Track My Order <ArrowRight className="h-4 w-4" />
          </Button>
          <Button onClick={() => navigate({ name: 'shop' })} variant="outline" className="rounded-full">Continue Shopping</Button>
        </div>
      </motion.div>
    </div>
  )
}
