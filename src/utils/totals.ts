// Helpers for calculating payment totals. All totals in the app come from here.
import type { CategoryId, Payment, Shop } from '../types'

// Amounts are added in whole paise so totals never drift by a fraction.
const toPaise = (rupees: number) => Math.round(rupees * 100)
const toRupees = (paise: number) => paise / 100

export function sumAmounts(payments: Payment[]): number {
  return toRupees(payments.reduce((sum, p) => sum + toPaise(p.amount), 0))
}

export function totalsByShop(payments: Payment[]): Map<string, number> {
  const paise = new Map<string, number>()
  for (const p of payments) {
    paise.set(p.shopId, (paise.get(p.shopId) ?? 0) + toPaise(p.amount))
  }
  return new Map([...paise].map(([id, v]) => [id, toRupees(v)]))
}

export interface NeighbourhoodTotal {
  name: string
  total: number
  byCategory: Record<CategoryId, number>
}

export function totalsByNeighbourhood(
  shops: Shop[],
  payments: Payment[],
): Map<string, NeighbourhoodTotal> {
  const shopById = new Map(shops.map((s) => [s.id, s]))
  const paise = new Map<string, { total: number; byCategory: Record<CategoryId, number> }>()
  for (const p of payments) {
    const shop = shopById.get(p.shopId)
    if (!shop) continue
    let entry = paise.get(shop.neighbourhood)
    if (!entry) {
      entry = { total: 0, byCategory: { food: 0, groceries: 0, health: 0, travel: 0 } }
      paise.set(shop.neighbourhood, entry)
    }
    const amount = toPaise(p.amount)
    entry.total += amount
    entry.byCategory[shop.category] += amount
  }
  const result = new Map<string, NeighbourhoodTotal>()
  for (const [name, e] of paise) {
    result.set(name, {
      name,
      total: toRupees(e.total),
      byCategory: {
        food: toRupees(e.byCategory.food),
        groceries: toRupees(e.byCategory.groceries),
        health: toRupees(e.byCategory.health),
        travel: toRupees(e.byCategory.travel),
      },
    })
  }
  return result
}

// Shows rupees like Google Pay: "₹1,02,279.75", and no decimals for whole amounts ("₹902").
export function formatRupees(rupees: number): string {
  const whole = Number.isInteger(rupees)
  return (
    '₹' +
    rupees.toLocaleString('en-IN', {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2,
    })
  )
}

// Short form for small spaces like rings: "₹950", "₹29.2K", "₹1.02L".
export function formatRupeesCompact(rupees: number): string {
  const trim = (n: number, digits: number) => String(Number(n.toFixed(digits)))
  if (rupees < 1000) return '₹' + Math.round(rupees)
  if (rupees < 100000) return '₹' + trim(rupees / 1000, 1) + 'K'
  return '₹' + trim(rupees / 100000, 2) + 'L'
}

// Key is "YYYY-MM".
export function totalsByMonth(payments: Payment[]): Map<string, number> {
  const paise = new Map<string, number>()
  for (const p of payments) {
    const month = p.date.slice(0, 7)
    paise.set(month, (paise.get(month) ?? 0) + toPaise(p.amount))
  }
  return new Map([...paise].map(([m, v]) => [m, toRupees(v)]))
}

// Total per category, for a list of payments. Added in paise, so the categories add up
// exactly to sumAmounts() of the same payments.
export function totalsByCategory(payments: Payment[], shopsById: Map<string, Shop>): Record<CategoryId, number> {
  const paise: Record<CategoryId, number> = { food: 0, groceries: 0, health: 0, travel: 0 }
  for (const p of payments) {
    const shop = shopsById.get(p.shopId)
    if (shop) paise[shop.category] += toPaise(p.amount)
  }
  return {
    food: toRupees(paise.food),
    groceries: toRupees(paise.groceries),
    health: toRupees(paise.health),
    travel: toRupees(paise.travel),
  }
}
