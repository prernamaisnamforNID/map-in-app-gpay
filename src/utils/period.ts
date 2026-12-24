// The Date filter: which periods can be chosen, and which payments fall inside them.
import type { Payment } from '../types'

// The date the app treats as "today" (YYYY-MM-DD). The sample payments end on this day.
export const TODAY = '2026-12-23'

export type PeriodId = 'this-month' | 'last-30-days' | 'last-90-days'

export const PERIODS: { id: PeriodId; label: string }[] = [
  { id: 'this-month', label: 'This month' },
  { id: 'last-30-days', label: 'Last 30 days' },
  { id: 'last-90-days', label: 'Last 90 days' },
]

export const DEFAULT_PERIOD: PeriodId = 'this-month'

// How a period is said after a count, as in "3 payments this month".
const PERIOD_PHRASES: Record<PeriodId, string> = {
  'this-month': 'this month',
  'last-30-days': 'in the last 30 days',
  'last-90-days': 'in the last 90 days',
}

export function countInPeriod(count: number, id: PeriodId): string {
  return `${count} ${count === 1 ? 'payment' : 'payments'} ${PERIOD_PHRASES[id]}`
}

export function periodLabel(id: PeriodId): string {
  return PERIODS.find((p) => p.id === id)?.label ?? ''
}

// The first day of a period. Today counts as day 1, so "Last 30 days" starts 29 days ago.
function firstDay(id: PeriodId): string {
  if (id === 'this-month') return TODAY.slice(0, 8) + '01'
  const [y, m, d] = TODAY.split('-').map(Number)
  const daysBack = id === 'last-30-days' ? 29 : 89
  return new Date(Date.UTC(y, m - 1, d - daysBack)).toISOString().slice(0, 10)
}

export function paymentsInPeriod(payments: Payment[], id: PeriodId): Payment[] {
  const from = firstDay(id)
  return payments.filter((p) => p.date >= from && p.date <= TODAY)
}
