export function formatPrice(n: number) {
  // Pakistani Rupee formatting: "Rs. 2,499" (whole rupees, comma separators)
  const rounded = Math.round(n)
  return 'Rs. ' + rounded.toLocaleString('en-US')
}

export function classNames(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export function discountPercent(price: number, compareAt?: number | null) {
  if (!compareAt || compareAt <= price) return 0
  return Math.round(((compareAt - price) / compareAt) * 100)
}

export function orderStatusColor(status: string) {
  switch (status) {
    case 'DELIVERED': return 'text-emerald-600 bg-emerald-50 border-emerald-200'
    case 'SHIPPED': return 'text-sky-600 bg-sky-50 border-sky-200'
    case 'CONFIRMED': return 'text-amber-600 bg-amber-50 border-amber-200'
    case 'PENDING': return 'text-zinc-600 bg-zinc-50 border-zinc-200'
    case 'CANCELLED': return 'text-red-600 bg-red-50 border-red-200'
    default: return 'text-zinc-600 bg-zinc-50 border-zinc-200'
  }
}
