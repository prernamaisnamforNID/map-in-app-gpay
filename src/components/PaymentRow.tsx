// A single payment entry in the payment sheet.
import type { Payment, Shop } from '../types'
import { CATEGORIES } from '../types'
import { formatRupees } from '../utils/totals'
import CategoryIcon from './CategoryIcon'

interface Props {
  payment: Payment
  shop: Shop
}

function formatDay(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
}

export default function PaymentRow({ payment, shop }: Props) {
  return (
    <li className="payment-row">
      <span
        className="payment-row__avatar"
        style={{ background: CATEGORIES[shop.category].colour }}
      >
        <CategoryIcon category={shop.category} size={22} colour="#ffffff" />
      </span>
      <div className="payment-row__text">
        <div className="payment-row__name">{shop.name}</div>
        <div className="payment-row__date">{formatDay(payment.date)}</div>
      </div>
      <div className="payment-row__amount">{formatRupees(payment.amount)}</div>
    </li>
  )
}
