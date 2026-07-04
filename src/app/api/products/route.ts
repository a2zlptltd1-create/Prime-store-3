import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { serializeProduct } from '@/lib/serialize'
import { requireAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const q = searchParams.get('q')?.trim()
  const featured = searchParams.get('featured')
  const newArrival = searchParams.get('new')
  const sort = searchParams.get('sort') || 'latest'
  const minPrice = searchParams.get('minPrice')
  const maxPrice = searchParams.get('maxPrice')
  const limit = parseInt(searchParams.get('limit') || '0')

  const where: any = {}
  if (category) {
    const cat = await db.category.findUnique({ where: { slug: category } })
    if (cat) where.categoryId = cat.id
  }
  const slug = searchParams.get('slug')
  if (slug) {
    where.slug = slug
  }
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
    ]
  }
  if (featured === 'true') where.featured = true
  if (newArrival === 'true') where.newArrival = true
  if (minPrice || maxPrice) {
    where.price = {}
    if (minPrice) where.price.gte = parseFloat(minPrice)
    if (maxPrice) where.price.lte = parseFloat(maxPrice)
  }

  let orderBy: any = { createdAt: 'desc' }
  if (sort === 'price-asc') orderBy = { price: 'asc' }
  if (sort === 'price-desc') orderBy = { price: 'desc' }
  if (sort === 'rating') orderBy = { rating: 'desc' }
  if (sort === 'popular') orderBy = { reviewCount: 'desc' }

  const products = await db.product.findMany({
    where,
    orderBy,
    include: { category: true },
    ...(limit ? { take: limit } : {}),
  })

  return NextResponse.json({ products: products.map(serializeProduct) })
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin()
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const product = await db.product.create({
    data: {
      name: body.name,
      slug: body.slug || (body.name + '-' + Date.now()).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: body.description || '',
      price: parseFloat(body.price),
      compareAtPrice: body.compareAtPrice ? parseFloat(body.compareAtPrice) : null,
      categoryId: body.categoryId,
      images: JSON.stringify(body.images || []),
      sizes: JSON.stringify(body.sizes || []),
      colors: JSON.stringify(body.colors || []),
      stock: parseInt(body.stock || '0'),
      sku: body.sku || null,
      featured: !!body.featured,
      newArrival: !!body.newArrival,
      tags: JSON.stringify(body.tags || []),
    },
    include: { category: true },
  })
  return NextResponse.json({ product: serializeProduct(product) })
}
