import type { Product, Review, Order, Coupon, OrderItem, ShippingAddress } from './types'

export function serializeProduct(p: any): Product {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    categoryId: p.categoryId,
    category: p.category
      ? { id: p.category.id, name: p.category.name, slug: p.category.slug }
      : undefined,
    images: safeParseArray(p.images),
    sizes: safeParseArray(p.sizes),
    colors: safeParseArray(p.colors),
    stock: p.stock,
    sku: p.sku ?? null,
    rating: p.rating,
    reviewCount: p.reviewCount,
    featured: p.featured,
    newArrival: p.newArrival,
    tags: safeParseArray(p.tags),
    createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
  }
}

export function serializeReview(r: any): Review {
  return {
    id: r.id,
    productId: r.productId,
    userId: r.userId,
    userName: r.userName,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
  }
}

export function serializeOrder(o: any): Order {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    subtotal: o.subtotal,
    discount: o.discount,
    shipping: o.shipping,
    total: o.total,
    couponCode: o.couponCode,
    items: safeParseArray(o.items) as OrderItem[],
    shippingAddress: safeParse(o.shippingAddress) as ShippingAddress,
    trackingNumber: o.trackingNumber,
    createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : o.createdAt,
  }
}

export function serializeCoupon(c: any): Coupon {
  return {
    id: c.id,
    code: c.code,
    type: c.type,
    value: c.value,
    minOrder: c.minOrder,
    active: c.active,
  }
}

function safeParseArray(s: string | null | undefined): any[] {
  if (!s) return []
  try {
    const v = JSON.parse(s)
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}

function safeParse(s: string | null | undefined): any {
  if (!s) return {}
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}
