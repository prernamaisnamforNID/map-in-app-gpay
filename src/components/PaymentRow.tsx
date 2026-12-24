// A single payment entry in the payment sheet.
import type { Payment, Shop } from '../types'
import { CATEGORIES } from '../types'
import { formatDay } from '../utils/dates'
import { formatRupees } from '../utils/totals'
import CategoryIcon from './CategoryIcon'

interface Props {
  payment: Payment
  shop: Shop
  onSelect: () => void
}

export default function PaymentRow({ payment, shop, onSelect }: Props) {
  return (
    <li>
      <button type="button" className="payment-row" onClick={onSelect}>
        <span
          className="payment-row__avatar"
          style={{ background: CATEGORIES[shop.category].colour }}
        >
          <CategoryIcon category={shop.category} size={22} colour="#ffffff" />
        </span>
        <span className="payment-row__text">
          <span className="payment-row__name">{shop.name}</span>
          <span className="payment-row__date">{formatDay(payment.date)}</span>
        </span>
        <span className="payment-row__amount">{formatRupees(payment.amount)}</span>
      </button>
    </li>
  )
}
