import { PrismaClient } from '@prisma/client'
import { db } from '../src/lib/db'

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

// 6 categories as requested (using real uploaded product images)
const categories = [
  { name: 'Makeup & Beauty', slug: 'makeup-beauty', desc: 'Color cosmetics and skincare crafted to make you glow.', img: '/products-v3/eyeshadow-palette.jpg' },
  { name: 'Perfumes', slug: 'perfumes', desc: 'Signature fragrances that linger beautifully all day.', img: '/products-v3/elixir-noir-perfume.webp' },
  { name: "Footwear (Men)", slug: 'footwear-men', desc: 'Premium men\'s footwear, from brogues to clean sneakers.', img: '/products-v3/brown-brogue-shoes.jpg' },
  { name: "Footwear (Women)", slug: 'footwear-women', desc: 'Elegant heels and sandals for every occasion.', img: '/products-v3/gold-heel-sandals.jpg' },
  { name: 'Clothing (Men)', slug: 'clothing-men', desc: 'Tailored essentials and smart staples for the modern man.', img: '/products-v3/black-blazer.png' },
  { name: 'Clothing (Women)', slug: 'clothing-women', desc: 'Effortless, elevated pieces for her wardrobe.', img: '/products-v3/camel-sweater.webp' },
]

// 12 unique products mapped to their categories (using real uploaded images)
const products = [
  // Makeup & Beauty
  { name: 'Gilded Eyeshadow Palette', desc: 'A 12-shade palette of warm nudes, bronzes and shimmering golds. Buttery, blendable formula for day-to-night looks.', price: 2499, compareAt: 3299, img: 'eyeshadow-palette.jpg', cat: 'makeup-beauty', sizes: ['Standard'], colors: [{ name: 'Gilded', hex: '#c9a227' }] },
  { name: 'Radiance Night Cream', desc: 'A luxurious overnight moisturizer with peptides and 24k gold. Restores firmness and a luminous glow by morning.', price: 3299, compareAt: 4299, img: 'night-cream.webp', cat: 'makeup-beauty', sizes: ['50ml'], colors: [{ name: 'Gold', hex: '#c9a227' }] },
  { name: 'Crimson Velvet Lipstick', desc: 'A weightless matte lipstick in deep crimson with up to 12-hour wear. Enriched with hyaluronic acid.', price: 1299, compareAt: 1699, img: 'lipstick.webp', cat: 'makeup-beauty', sizes: ['Standard'], colors: [{ name: 'Crimson', hex: '#9b1b2c' }] },
  // Perfumes
  { name: 'Élixir Noir Parfum', desc: 'A bewitching amber-floral fragrance with notes of bergamot, black orchid and warm vanilla. Long-lasting eau de parfum, 50ml.', price: 5999, compareAt: 7499, img: 'elixir-noir-perfume.webp', cat: 'perfumes', sizes: ['50ml', '100ml'], colors: [{ name: 'Noir', hex: '#0E0E0E' }] },
  // Footwear (Men)
  { name: 'Heritage Brown Brogues', desc: 'Hand-finished brown leather brogue oxfords with a classic wingtip detail. A benchmark of timeless craftsmanship.', price: 6499, compareAt: 8499, img: 'brown-brogue-shoes.jpg', cat: 'footwear-men', sizes: ['40', '41', '42', '43', '44', '45'], colors: [{ name: 'Brown', hex: '#6b4423' }] },
  { name: 'Cloud White Sneakers', desc: 'Minimalist white leather sneakers with a cushioned sole and clean lines. Everyday luxury, effortlessly versatile.', price: 4999, compareAt: 6499, img: 'white-sneakers.jpg', cat: 'footwear-men', sizes: ['39', '40', '41', '42', '43', '44'], colors: [{ name: 'White', hex: '#ffffff' }] },
  // Footwear (Women)
  { name: 'Aurelia Gold Heel Sandals', desc: 'Strappy gold metallic sandals with a block heel and ankle tie. Statement elegance for evenings out.', price: 4499, compareAt: 5999, img: 'gold-heel-sandals.jpg', cat: 'footwear-women', sizes: ['36', '37', '38', '39', '40'], colors: [{ name: 'Gold', hex: '#c9a227' }] },
  { name: 'Noir Strap Heels', desc: 'Sleek black strappy heels with an adjustable ankle strap and stiletto heel. Refined sophistication.', price: 4799, compareAt: 6299, img: 'black-strap-heels.webp', cat: 'footwear-women', sizes: ['36', '37', '38', '39', '40'], colors: [{ name: 'Black', hex: '#0E0E0E' }] },
  // Clothing (Men)
  { name: 'Navy Blue Dress Shirt', desc: 'A crisp navy blue dress shirt cut from breathable cotton with a tailored fit. A versatile smart-casual essential.', price: 2799, compareAt: 3699, img: 'navy-blue-shirt.jpg', cat: 'clothing-men', sizes: ['S', 'M', 'L', 'XL'], colors: [{ name: 'Navy', hex: '#1c2541' }] },
  { name: 'Black Double-Breasted Blazer', desc: 'A sharply tailored black double-breasted blazer in premium wool. Structured shoulders and a timeless silhouette.', price: 7999, compareAt: 10499, img: 'black-blazer.png', cat: 'clothing-men', sizes: ['S', 'M', 'L', 'XL'], colors: [{ name: 'Black', hex: '#0E0E0E' }] },
  { name: 'Classic Blue Jeans', desc: 'Premium blue denim with a slim, flattering fit and a mid-rise waist. Reinforced stitching for lasting wear.', price: 3499, compareAt: 4499, img: 'blue-jeans.jpg', cat: 'clothing-men', sizes: ['30', '32', '34', '36'], colors: [{ name: 'Blue', hex: '#2b4a6f' }] },
  // Clothing (Women)
  { name: 'Camel Oversized Sweater', desc: 'A cozy beige-camel oversized chunky knit sweater with a relaxed drop-shoulder fit. Layering perfection.', price: 3999, compareAt: 5299, img: 'camel-sweater.webp', cat: 'clothing-women', sizes: ['S', 'M', 'L'], colors: [{ name: 'Camel', hex: '#c19a6b' }] },
]

const sampleReviews = [
  { rating: 5, title: 'Absolutely stunning', comment: 'Exceeded my expectations. The quality and craftsmanship are phenomenal.' },
  { rating: 5, title: 'Luxury feels real', comment: 'Worth every rupee. Feels premium and looks even better in person.' },
  { rating: 4, title: 'Great buy', comment: 'Beautiful piece, fits true to size. Delivery was quick.' },
  { rating: 5, title: 'My new favorite', comment: 'I get compliments every time I wear it. Will buy again.' },
  { rating: 4, title: 'Good value', comment: 'Solid quality for the price. Would recommend to friends.' },
]

async function main() {
  console.log('Seeding PrimeStore (v2 catalog — 6 categories, 12 products)...')

  // Admin user
  const adminPass = await hashDemo('admin123')
  await db.user.upsert({
    where: { email: 'admin@primestore.com' },
    update: {},
    create: { email: 'admin@primestore.com', password: adminPass, name: 'PrimeStore Admin', role: 'ADMIN' },
  })

  // Demo customer
  const custPass = await hashDemo('demo1234')
  const cust = await db.user.upsert({
    where: { email: 'demo@primestore.com' },
    update: {},
    create: { email: 'demo@primestore.com', password: custPass, name: 'Ayesha Khan', role: 'CUSTOMER', phone: '+92 300 1234567', address: '12 Gulberg Ave', city: 'Lahore', country: 'Pakistan' },
  })

  // Wipe old catalog
  await db.review.deleteMany()
  await db.wishlistItem.deleteMany()
  await db.product.deleteMany()
  await db.category.deleteMany()

  // Create categories
  const catMap: Record<string, string> = {}
  for (const c of categories) {
    const created = await db.category.create({
      data: { name: c.name, slug: c.slug, description: c.desc, image: c.img },
    })
    catMap[c.slug] = created.id
  }

  // Create products
  for (let i = 0; i < products.length; i++) {
    const p = products[i]
    const slug = slugify(p.name) + '-' + i
    const featured = i % 4 === 0
    const newArrival = i >= products.length - 5
    const reviewCount = 3 + (i % 3)
    const rating = 4 + ((i % 10) / 10)
    const product = await db.product.create({
      data: {
        name: p.name,
        slug,
        description: p.desc,
        price: p.price,
        compareAtPrice: p.compareAt,
        categoryId: catMap[p.cat],
        images: JSON.stringify([`/products-v3/${p.img}`]),
        sizes: JSON.stringify(p.sizes),
        colors: JSON.stringify(p.colors),
        stock: 20 + (i * 3) % 40,
        sku: `PS-${p.cat.slice(0, 2).toUpperCase()}-${(1000 + i)}`,
        rating: Math.round(rating * 10) / 10,
        reviewCount,
        featured,
        newArrival,
        tags: JSON.stringify([p.cat, featured ? 'featured' : '', newArrival ? 'new' : ''].filter(Boolean)),
      },
    })

    for (let r = 0; r < reviewCount; r++) {
      const rv = sampleReviews[(i + r) % sampleReviews.length]
      await db.review.create({
        data: {
          productId: product.id,
          userId: r === 0 ? cust.id : null,
          userName: r === 0 ? 'Ayesha K.' : ['Mariam A.', 'Sara L.', 'Hina R.', 'Daniyal N.', 'Zara M.'][r % 5],
          rating: rv.rating,
          title: rv.title,
          comment: rv.comment,
        },
      })
    }
  }

  // Coupons (PKR)
  await db.coupon.deleteMany()
  await db.coupon.create({ data: { code: 'PRIME10', type: 'PERCENT', value: 10, minOrder: 3000, maxUses: 1000, active: true } })
  await db.coupon.create({ data: { code: 'WELCOME20', type: 'PERCENT', value: 20, minOrder: 8000, maxUses: 500, active: true } })
  await db.coupon.create({ data: { code: 'FLAT500', type: 'FIXED', value: 500, minOrder: 3000, maxUses: 200, active: true } })

  // Sample order for demo customer (PKR)
  await db.order.deleteMany({ where: { userId: cust.id } })
  {
    const sampleProduct = await db.product.findFirst()
    if (sampleProduct) {
      const subtotal = sampleProduct.price
      const discount = Math.round(subtotal * 0.1)
      await db.order.create({
        data: {
          orderNumber: 'PS-100001',
          userId: cust.id,
          status: 'DELIVERED',
          paymentMethod: 'Cash on Delivery',
          paymentStatus: 'COD',
          subtotal,
          discount,
          shipping: 0,
          total: subtotal - discount,
          couponCode: 'PRIME10',
          items: JSON.stringify([{ productId: sampleProduct.id, name: sampleProduct.name, price: subtotal, qty: 1, image: JSON.parse(sampleProduct.images)[0] }]),
          shippingAddress: JSON.stringify({ name: 'Ayesha Khan', phone: '+92 300 1234567', address: '12 Gulberg Ave', city: 'Lahore', country: 'Pakistan', zip: '54000' }),
          trackingNumber: 'PS-TRK-784512',
        },
      })
    }
  }

  console.log('Seed complete (v2 catalog). Admin: admin@primestore.com / admin123 | Customer: demo@primestore.com / demo1234')
}

async function hashDemo(pw: string) {
  return 'demo$' + Buffer.from(pw).toString('base64')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await db.$disconnect() })
