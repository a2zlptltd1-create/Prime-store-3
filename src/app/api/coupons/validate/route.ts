import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { serializeCoupon } from '@/lib/serialize'

export async function POST(req: NextRequest) {
  const { code, subtotal } = await req.json()
  if (!code) return NextResponse.json({ error: 'Code required' }, { status: 400 })

  const coupon = await db.coupon.findUnique({ where: { code: code.toUpperCase().trim() } })
  if (!coupon || !coupon.active) {
    return NextResponse.json({ error: 'Invalid coupon code' }, { status: 404 })
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return NextResponse.json({ error: 'Coupon has expired' }, { status: 400 })
  }
  if (coupon.usedCount >= coupon.maxUses) {
    return NextResponse.json({ error: 'Coupon usage limit reached' }, { status: 400 })
  }
  if (subtotal < coupon.minOrder) {
    return NextResponse.json({
      error: `Minimum order of Rs. ${coupon.minOrder.toLocaleString('en-US')} required for this coupon`,
    }, { status: 400 })
  }
  const discount =
    coupon.type === 'PERCENT'
      ? Math.round(subtotal * (coupon.value / 100) * 100) / 100
      : coupon.value

  return NextResponse.json({
    coupon: serializeCoupon(coupon),
    discount,
  })
}
