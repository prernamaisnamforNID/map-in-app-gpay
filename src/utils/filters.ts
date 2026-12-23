// Helpers for filtering payments. Search matches the receiver (shop) name, ignoring case.
import type { Payment, Shop } from '../types'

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
