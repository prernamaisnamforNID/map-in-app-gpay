// Helpers for filtering payments. Text matching ignores capital letters.
import type { CategoryId, Payment, Shop } from '../types'

// Payments whose receiver (shop) name contains the search text.
export function filterPayments(
  payments: Payment[],
  shopsById: Map<string, Shop>,
  query: string,
): Payment[] {
  const q = query.trim().toLowerCase()
  if (!q) return payments
  return payments.filter((p) => shopsById.get(p.shopId)?.name.toLowerCase().includes(q))
}

// Only the payments made at shops in one neighbourhood.
export function paymentsInNeighbourhood(
  payments: Payment[],
  shopsById: Map<string, Shop>,
  neighbourhood: string,
): Payment[] {
  return payments.filter((p) => shopsById.get(p.shopId)?.neighbourhood === neighbourhood)
}

// Only the payments at shops in the chosen categories. No categories chosen means all of them.
export function paymentsInCategories(
  payments: Payment[],
  shopsById: Map<string, Shop>,
  categories: CategoryId[],
): Payment[] {
  if (categories.length === 0) return payments
  return payments.filter((p) => {
    const category = shopsById.get(p.shopId)?.category
    return category !== undefined && categories.includes(category)
  })
}

// Neighbourhood names that contain the search text, in alphabetical order.
export function matchNeighbourhoods(shops: Shop[], query: string): string[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const names = new Set(shops.map((s) => s.neighbourhood))
  return [...names].filter((n) => n.toLowerCase().includes(q)).sort()
}
