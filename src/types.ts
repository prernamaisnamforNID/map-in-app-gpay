// Shared TypeScript types for shops and payments, plus the category list.

export type CategoryId = 'food' | 'groceries' | 'health' | 'travel'

export interface Category {
  id: CategoryId
  label: string
  shortLabel: string // used in the legend, the Category pop-up and the Category button
  colour: string
}

// One label and one colour per category, used everywhere in the app.
// The matching icon is drawn in components/CategoryIcon.tsx.
export const CATEGORIES: Record<CategoryId, Category> = {
  food: { id: 'food', label: 'Food and cafes', shortLabel: 'Food', colour: '#E8710A' },
  groceries: { id: 'groceries', label: 'Groceries and shopping', shortLabel: 'Shopping', colour: '#188038' },
  health: { id: 'health', label: 'Health and pharmacy', shortLabel: 'Health', colour: '#D93025' },
  travel: { id: 'travel', label: 'Travel and fuel', shortLabel: 'Travel', colour: '#1A73E8' },
}

export const CATEGORY_IDS: CategoryId[] = ['food', 'groceries', 'health', 'travel']

export interface Shop {
  id: string
  name: string
  category: CategoryId
  neighbourhood: string
  lat: number
  lng: number
}

// Happy path only: every payment is completed.
export type PaymentStatus = 'Completed'

export interface Payment {
  id: string
  shopId: string
  date: string // YYYY-MM-DD
  amount: number // rupees
  status: PaymentStatus
  paymentMethod: string
}

// What is selected on the map or in the list. `nonce` changes on every tap, so tapping
// the same thing again still scrolls the list or moves the map.
export type Selection =
  | { kind: 'area'; name: string }
  | { kind: 'shop'; id: string; from: 'map' | 'list'; nonce: number }
  | null
