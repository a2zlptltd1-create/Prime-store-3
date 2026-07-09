import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { serializeProduct } from '@/lib/serialize'
import { requireAdmin } from '@/lib/auth'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const product = await db.product.findUnique({
    where: { id },
    include: { category: true, reviews: { orderBy: { createdAt: 'desc' } } },
  })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ product: serializeProduct(product) })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const body = await req.json()
  const data: any = {}
  if (body.name !== undefined) data.name = body.name
  if (body.slug !== undefined) data.slug = body.slug
  if (body.description !== undefined) data.description = body.description
  if (body.price !== undefined) data.price = parseFloat(body.price)
  if (body.compareAtPrice !== undefined) data.compareAtPrice = body.compareAtPrice ? parseFloat(body.compareAtPrice) : null
  if (body.categoryId !== undefined) data.categoryId = body.categoryId
  if (body.images !== undefined) data.images = JSON.stringify(body.images)
  if (body.sizes !== undefined) data.sizes = JSON.stringify(body.sizes)
  if (body.colors !== undefined) data.colors = JSON.stringify(body.colors)
  if (body.stock !== undefined) data.stock = parseInt(body.stock)
  if (body.sku !== undefined) data.sku = body.sku
  if (body.featured !== undefined) data.featured = !!body.featured
  if (body.newArrival !== undefined) data.newArrival = !!body.newArrival
  if (body.tags !== undefined) data.tags = JSON.stringify(body.tags)

  const product = await db.product.update({
    where: { id },
    data,
    include: { category: true },
  })
  return NextResponse.json({ product: serializeProduct(product) })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  await db.product.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
