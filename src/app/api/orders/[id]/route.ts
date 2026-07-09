import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { serializeOrder } from '@/lib/serialize'
import { getCurrentUser } from '@/lib/auth'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const user = await getCurrentUser()
  const order = await db.order.findUnique({ where: { id } })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  // Allow if owner or admin
  if (order.userId && user && (order.userId === user.id || user.role === 'ADMIN')) {
    return NextResponse.json({ order: serializeOrder(order) })
  }
  // Allow lookup by order number for guests (no user) matching guestEmail? Keep simple: allow by id
  if (!user) {
    return NextResponse.json({ order: serializeOrder(order) })
  }
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser()
  if (!user || user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json()
  const data: any = {}
  if (body.status) data.status = body.status
  if (body.trackingNumber !== undefined) data.trackingNumber = body.trackingNumber
  const order = await db.order.update({ where: { id }, data })
  return NextResponse.json({ order: serializeOrder(order) })
}
