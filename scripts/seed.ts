import { PrismaClient } from '@prisma/client'
import { db } from '../src/lib/db'

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

const clothes = [
  { name: 'Onyx Tailored Blazer', desc: 'A sharply tailored single-breasted blazer crafted from premium Italian wool. Timeless silhouette with structured shoulders and gold-toned buttons.', price: 289, compareAt: 399, img: 'clothes-1', sizes: ['XS', 'S', 'M', 'L', 'XL'], colors: [{ name: 'Black', hex: '#0E0E0E' }, { name: 'Charcoal', hex: '#3a3a3a' }] },
  { name: 'Ivory Silk Blouse', desc: 'An elegant blouse cut from fluid mulberry silk with a refined sheen. Pleated details and mother-of-pearl buttons complete the luxurious feel.', price: 179, compareAt: 229, img: 'clothes-2', sizes: ['XS', 'S', 'M', 'L'], colors: [{ name: 'Ivory', hex: '#F4F1E8' }, { name: 'Champagne', hex: '#E6D7B8' }] },
  { name: 'Midnight Slim Denim', desc: 'Premium Japanese selvedge denim with a slim, flattering fit and a deep indigo-black wash. Reinforced stitching for lasting wear.', price: 149, compareAt: 199, img: 'clothes-3', sizes: ['28', '30', '32', '34', '36'], colors: [{ name: 'Midnight', hex: '#1c2330' }] },
  { name: 'Camel Cashmere Sweater', desc: 'Ultra-soft pure cashmere knit with a relaxed ribbed finish. Layering perfection with understated luxury.', price: 219, compareAt: 279, img: 'clothes-4', sizes: ['S', 'M', 'L', 'XL'], colors: [{ name: 'Camel', hex: '#c19a6b' }, { name: 'Black', hex: '#0E0E0E' }] },
  { name: 'Noir Wool Trench Coat', desc: 'A classic double-breasted trench in water-resistant wool blend with a belted waist and storm flap. A wardrobe icon.', price: 349, compareAt: 459, img: 'clothes-1', sizes: ['S', 'M', 'L', 'XL'], colors: [{ name: 'Black', hex: '#0E0E0E' }] },
  { name: 'Pearl Wrap Dress', desc: 'A fluid wrap dress in pearl-white crepe with a flattering V-neck and tie waist. Effortless elegance for any occasion.', price: 199, compareAt: 259, img: 'clothes-2', sizes: ['XS', 'S', 'M', 'L'], colors: [{ name: 'Pearl', hex: '#f0ece4' }] },
  { name: 'Slate Linen Shirt', desc: 'Breathable European linen shirt with a relaxed cut. A refined essential for warm-weather dressing.', price: 129, compareAt: 169, img: 'clothes-4', sizes: ['S', 'M', 'L', 'XL'], colors: [{ name: 'Slate', hex: '#708090' }, { name: 'White', hex: '#ffffff' }] },
  { name: 'Espresso Pleated Trousers', desc: 'Tailored pleated trousers with a tapered leg in a rich espresso wool blend. Polished and comfortable.', price: 159, compareAt: 209, img: 'clothes-3', sizes: ['30', '32', '34', '36'], colors: [{ name: 'Espresso', hex: '#3b2317' }] },
]

const shoes = [
  { name: 'Stiletto Heel Noir', desc: 'A timeless 100mm stiletto in glossy black patent leather. Cushioned insole for all-night comfort.', price: 229, compareAt: 299, img: 'shoes-1', sizes: ['36', '37', '38', '39', '40', '41'], colors: [{ name: 'Black', hex: '#0E0E0E' }] },
  { name: 'Cloud Leather Sneaker', desc: 'Minimalist white leather sneakers with a cushioned sole and hand-stitched detailing. Everyday luxury.', price: 189, compareAt: 239, img: 'shoes-2', sizes: ['38', '39', '40', '41', '42', '43', '44'], colors: [{ name: 'White', hex: '#ffffff' }, { name: 'Black', hex: '#0E0E0E' }] },
  { name: 'Heritage Oxford Cognac', desc: 'Goodyear-welted oxford dress shoes in burnished cognac calfskin. A benchmark of craftsmanship.', price: 279, compareAt: 359, img: 'shoes-3', sizes: ['40', '41', '42', '43', '44', '45'], colors: [{ name: 'Cognac', hex: '#9a4a2a' }] },
  { name: 'Aurelia Gold Sandal', desc: 'Strappy gold metallic sandals with a block heel and ankle tie. Statement evening elegance.', price: 209, compareAt: 269, img: 'shoes-4', sizes: ['36', '37', '38', '39', '40'], colors: [{ name: 'Gold', hex: '#c9a227' }] },
  { name: 'Noir Chelsea Boot', desc: 'Sleek black suede Chelsea boots with elastic gore panels and a stacked heel. Refined edge.', price: 259, compareAt: 329, img: 'shoes-1', sizes: ['38', '39', '40', '41', '42', '43'], colors: [{ name: 'Black', hex: '#0E0E0E' }] },
  { name: 'Ivory Runner', desc: 'Performance-luxury runners with ivory knit upper and gold accents. Lightweight comfort meets style.', price: 199, compareAt: 249, img: 'shoes-2', sizes: ['38', '39', '40', '41', '42', '43', '44'], colors: [{ name: 'Ivory', hex: '#f4f1e8' }] },
  { name: 'Loafer Tobacco', desc: 'Penny loafers in supple tobacco brown leather with a hand-burnished finish. Smart-casual essential.', price: 239, compareAt: 299, img: 'shoes-3', sizes: ['40', '41', '42', '43', '44'], colors: [{ name: 'Tobacco', hex: '#6b4423' }] },
  { name: 'Rose Gold Mule', desc: 'Slip-on mules in rose-gold metallic leather with a low heel. Effortless sophistication.', price: 179, compareAt: 229, img: 'shoes-4', sizes: ['36', '37', '38', '39', '40'], colors: [{ name: 'Rose Gold', hex: '#b76e79' }] },
]

const cosmetics = [
  { name: 'Élixir Noir Parfum', desc: 'A bewitching amber-floral fragrance with notes of bergamot, black orchid and warm vanilla. Long-lasting eau de parfum, 50ml.', price: 159, compareAt: 199, img: 'cosmetics-1', sizes: ['50ml', '100ml'], colors: [{ name: 'Amber', hex: '#d4a04a' }] },
  { name: 'Crimson Velvet Lipstick', desc: 'A weightless matte lipstick in deep crimson with up to 12-hour wear. Enriched with hyaluronic acid.', price: 39, compareAt: 49, img: 'cosmetics-2', sizes: ['Standard'], colors: [{ name: 'Crimson', hex: '#9b1b2c' }, { name: 'Nude', hex: '#c98e74' }, { name: 'Plum', hex: '#5e2a4a' }] },
  { name: 'Radiance Renew Cream', desc: 'A luxurious anti-aging moisturizer with peptides and 24k gold. Restores firmness and luminous glow. 50ml jar.', price: 129, compareAt: 169, img: 'cosmetics-3', sizes: ['30ml', '50ml'], colors: [{ name: 'Gold', hex: '#c9a227' }] },
  { name: 'Gilded Hour Eyeshadow Palette', desc: '12 richly pigmented shades from warm nudes to deep bronzes and shimmering golds. Buttery, blendable formula.', price: 69, compareAt: 89, img: 'cosmetics-4', sizes: ['12 shades'], colors: [{ name: 'Gilded', hex: '#c9a227' }] },
  { name: 'Rosé Lumière Parfum', desc: 'A luminous floral fragrance with damask rose, lychee and white musk. Feminine and modern. 50ml.', price: 149, compareAt: 189, img: 'cosmetics-1', sizes: ['50ml', '100ml'], colors: [{ name: 'Rose', hex: '#d98a96' }] },
  { name: 'Silk Serum Foundation', desc: 'A buildable medium-coverage foundation with a silk-like finish. Infused with skincare. 30ml.', price: 59, compareAt: 75, img: 'cosmetics-3', sizes: ['30ml'], colors: [{ name: 'Porcelain', hex: '#f3e7d3' }, { name: 'Honey', hex: '#d8a06a' }, { name: 'Espresso', hex: '#5c3a26' }] },
  { name: 'Mascara Noir Supreme', desc: 'A volumizing and lengthening mascara in intense black. Smudge-proof, 24-hour wear formula.', price: 34, compareAt: 44, img: 'cosmetics-2', sizes: ['Standard'], colors: [{ name: 'Noir', hex: '#0E0E0E' }] },
  { name: '24K Eye Lift Concentrate', desc: 'A targeted eye treatment with 24k gold and caffeine to reduce puffiness and fine lines. 15ml.', price: 99, compareAt: 129, img: 'cosmetics-4', sizes: ['15ml'], colors: [{ name: 'Gold', hex: '#c9a227' }] },
]

const sampleReviews = [
  { rating: 5, title: 'Absolutely stunning', comment: 'Exceeded my expectations. The quality and craftsmanship are phenomenal.' },
  { rating: 5, title: 'Luxury feels real', comment: 'Worth every penny. Feels premium and looks even better in person.' },
  { rating: 4, title: 'Great buy', comment: 'Beautiful piece, fits true to size. Shipping was quick.' },
  { rating: 5, title: 'My new favorite', comment: 'I get compliments every time I wear it. Will buy again.' },
  { rating: 4, title: 'Good value', comment: 'Solid quality for the price. Would recommend to friends.' },
]

async function main() {
  console.log('Seeding PrimeStore...')

  // Admin user
  const adminPass = await hashDemo('admin123')
  const admin = await db.user.upsert({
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

  // Categories
  const catClothes = await db.category.upsert({
    where: { slug: 'clothes' },
    update: {},
    create: { name: 'Clothes', slug: 'clothes', description: 'Curated designer apparel — tailored, timeless, and crafted to last.', image: '/images/categories/clothes.png' },
  })
  const catShoes = await db.category.upsert({
    where: { slug: 'shoes' },
    update: {},
    create: { name: 'Shoes', slug: 'shoes', description: 'Premium footwear, from hand-welted oxfords to statement heels.', image: '/images/categories/shoes.png' },
  })
  const catCosmetics = await db.category.upsert({
    where: { slug: 'cosmetics' },
    update: {},
    create: { name: 'Cosmetics', slug: 'cosmetics', description: 'Luxury beauty — fragrances, skincare, and color crafted to glow.', image: '/images/categories/cosmetics.png' },
  })

  const allProducts = [
    ...clothes.map((p) => ({ ...p, cat: catClothes.id, catName: 'clothes' })),
    ...shoes.map((p) => ({ ...p, cat: catShoes.id, catName: 'shoes' })),
    ...cosmetics.map((p) => ({ ...p, cat: catCosmetics.id, catName: 'cosmetics' })),
  ]

  // Clear existing products
  await db.review.deleteMany()
  await db.wishlistItem.deleteMany()
  await db.product.deleteMany()

  for (let i = 0; i < allProducts.length; i++) {
    const p = allProducts[i]
    const slug = slugify(p.name)
    const featured = i % 3 === 0
    const newArrival = i >= allProducts.length - 6
    const reviewCount = 3 + (i % 3)
    const rating = 4 + ((i % 10) / 10) // 4.0 - 4.9
    const product = await db.product.create({
      data: {
        name: p.name,
        slug: slug + '-' + i,
        description: p.desc,
        price: p.price,
        compareAtPrice: p.compareAt,
        categoryId: p.cat,
        images: JSON.stringify([`/images/products/${p.img}.png`]),
        sizes: JSON.stringify(p.sizes),
        colors: JSON.stringify(p.colors),
        stock: 20 + (i * 3) % 40,
        sku: `PS-${p.catName.slice(0, 2).toUpperCase()}-${(1000 + i)}`,
        rating: Math.round(rating * 10) / 10,
        reviewCount,
        featured,
        newArrival,
        tags: JSON.stringify([p.catName, featured ? 'featured' : '', newArrival ? 'new' : ''].filter(Boolean)),
      },
    })

    // add reviews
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

  // Coupons
  await db.coupon.upsert({
    where: { code: 'PRIME10' },
    update: {},
    create: { code: 'PRIME10', type: 'PERCENT', value: 10, minOrder: 100, maxUses: 1000, active: true },
  })
  await db.coupon.upsert({
    where: { code: 'WELCOME20' },
    update: {},
    create: { code: 'WELCOME20', type: 'PERCENT', value: 20, minOrder: 200, maxUses: 500, active: true },
  })
  await db.coupon.upsert({
    where: { code: 'FLAT50' },
    update: {},
    create: { code: 'FLAT50', type: 'FIXED', value: 50, minOrder: 300, maxUses: 200, active: true },
  })

  // Sample order for demo customer
  const existingOrder = await db.order.findFirst({ where: { userId: cust.id } })
  if (!existingOrder) {
    const sampleProduct = await db.product.findFirst()
    if (sampleProduct) {
      await db.order.create({
        data: {
          orderNumber: 'PS-100001',
          userId: cust.id,
          status: 'DELIVERED',
          paymentMethod: 'Credit Card',
          paymentStatus: 'PAID',
          subtotal: 289,
          discount: 28.9,
          shipping: 0,
          total: 260.1,
          couponCode: 'PRIME10',
          items: JSON.stringify([{ productId: sampleProduct.id, name: sampleProduct.name, price: 289, qty: 1, image: JSON.parse(sampleProduct.images)[0] }]),
          shippingAddress: JSON.stringify({ name: 'Ayesha Khan', phone: '+92 300 1234567', address: '12 Gulberg Ave', city: 'Lahore', country: 'Pakistan', zip: '54000' }),
          trackingNumber: 'PS-TRK-784512',
        },
      })
    }
  }

  console.log('Seed complete. Admin: admin@primestore.com / admin123 | Customer: demo@primestore.com / demo1234')
}

// Simple demo hashing (NOT for production — for demo auth only)
async function hashDemo(pw: string) {
  // light obfuscation; real apps should use bcrypt
  return 'demo$' + Buffer.from(pw).toString('base64')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
