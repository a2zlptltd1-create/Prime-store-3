import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAdmin } from '@/lib/auth'

export async function GET() {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [productCount, orderCount, userCount, reviews] = await Promise.all([
    db.product.count(),
    db.order.count(),
    db.user.count({ where: { role: 'CUSTOMER' } }),
    db.review.count(),
  ])

  const revenueAgg = await db.order.aggregate({ _sum: { total: true } })
  const revenue = revenueAgg._sum.total || 0

  const orders = await db.order.findMany({ orderBy: { createdAt: 'desc' }, take: 6 })
  const products = await db.product.findMany({
    orderBy: { createdAt: 'desc' },
    take: 6,
    include: { category: true },
  })

  const statusCounts = await db.order.groupBy({
    by: ['status'],
    _count: true,
  })

  // Sales over last 7 days
  const since = new Date()
  since.setDate(since.getDate() - 6)
  const recentOrders = await db.order.findMany({
    where: { createdAt: { gte: since } },
    select: { total: true, createdAt: true },
  })
  const days: { label: string; total: number }[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - i)
    const next = new Date(d)
    next.setDate(d.getDate() + 1)
    const total = recentOrders
      .filter((o) => o.createdAt >= d && o.createdAt < next)
      .reduce((s, o) => s + o.total, 0)
    days.push({ label: d.toLocaleDateString('en-US', { weekday: 'short' }), total: Math.round(total) })
  }

  return NextResponse.json({
    stats: {
      productCount,
      orderCount,
      userCount,
      reviews,
      revenue: Math.round(revenue),
    },
    statusCounts,
    sales: days,
    recentOrders: orders,
    recentProducts: products,
  })
}
