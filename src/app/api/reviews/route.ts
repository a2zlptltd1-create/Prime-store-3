import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { serializeReview } from '@/lib/serialize'
import { getSession } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { productId, rating, title, comment } = body
  if (!productId || !rating || !comment) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }
  const session = await getSession()
  const review = await db.review.create({
    data: {
      productId,
      userId: session?.id || null,
      userName: session?.name || body.name || 'Anonymous',
      rating: parseInt(rating),
      title: title || null,
      comment,
    },
  })

  // Recompute product rating
  const agg = await db.review.aggregate({
    where: { productId },
    _avg: { rating: true },
    _count: true,
  })
  await db.product.update({
    where: { id: productId },
    data: {
      rating: Math.round((agg._avg.rating || 0) * 10) / 10,
      reviewCount: agg._count,
    },
  })

  return NextResponse.json({ review: serializeReview(review) })
}
