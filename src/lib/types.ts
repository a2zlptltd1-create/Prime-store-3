export interface ProductColor {
  name: string
  hex: string
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  compareAtPrice: number | null
  categoryId: string
  category?: { id: string; name: string; slug: string }
  images: string[]
  sizes: string[]
  colors: ProductColor[]
  stock: number
  sku: string | null
  rating: number
  reviewCount: number
  featured: boolean
  newArrival: boolean
  tags: string[]
  createdAt: string
}

export interface Review {
  id: string
  productId: string
  userId: string | null
  userName: string
  rating: number
  title: string | null
  comment: string
  createdAt: string
}

export interface CartItem {
  productId: string
  name: string
  slug: string
  price: number
  image: string
  qty: number
  size: string
  color: string
  stock: number
}

export interface OrderItem {
  productId: string
  name: string
  price: number
  qty: number
  image: string
  size?: string
  color?: string
}

export interface ShippingAddress {
  name: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  zip: string
  notes?: string
}

export interface Order {
  id: string
  orderNumber: string
  status: string
  paymentMethod: string
  paymentStatus: string
  subtotal: number
  discount: number
  shipping: number
  total: number
  couponCode: string | null
  items: OrderItem[]
  shippingAddress: ShippingAddress
  trackingNumber: string | null
  createdAt: string
}

export interface Coupon {
  id: string
  code: string
  type: 'PERCENT' | 'FIXED'
  value: number
  minOrder: number
  active: boolean
}
