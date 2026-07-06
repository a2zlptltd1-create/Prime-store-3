import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { serializeOrder } from '@/lib/serialize'
import { getCurrentUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = await getCurrentUser()
  const { searchParams } = new URL(req.url)
  const all = searchParams.get('all') === 'true'
  if (all) {
    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    const orders = await db.order.findMany({ orderBy: { createdAt: 'desc' }, include: { user: true } })
    return NextResponse.json({ orders: orders.map(serializeOrder) })
  }
  if (!user) return NextResponse.json({ orders: [] })
  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json({ orders: orders.map(serializeOrder) })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { items, shippingAddress, paymentMethod, subtotal, discount, shipping, total, couponCode } = body

  if (!items || !items.length || !shippingAddress) {
    return NextResponse.json({ error: 'Invalid order' }, { status: 400 })
  }

  const user = await getCurrentUser()
  const orderNumber = 'PS-' + (100000 + Math.floor(Math.random() * 899999))
  const trackingNumber = 'PS-TRK-' + Math.floor(100000 + Math.random() * 899999)

  const order = await db.order.create({
    data: {
      orderNumber,
      userId: user?.id || null,
      guestEmail: user?.email || shippingAddress.email,
      status: 'CONFIRMED',
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'COD' : 'PAID',
      subtotal: parseFloat(subtotal),
      discount: parseFloat(discount || 0),
      shipping: parseFloat(shipping || 0),
      total: parseFloat(total),
      couponCode: couponCode || null,
      items: JSON.stringify(items),
      shippingAddress: JSON.stringify(shippingAddress),
      trackingNumber,
    },
  })

  // Increment coupon usage
  if (couponCode) {
    await db.coupon.updateMany({
      where: { code: couponCode },
      data: { usedCount: { increment: 1 } },
    })
  }

  // Decrement stock
  for (const item of items) {
    if (item.productId) {
      await db.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.qty } },
      })
    }
  }

  return NextResponse.json({ order: serializeOrder(order) })
}
