// A single payment entry in the payment sheet.
import type { Payment, Shop } from '../types'
import { CATEGORIES } from '../types'
import { formatRupees } from '../utils/totals'
import CategoryIcon from './CategoryIcon'

interface Props {
  payment: Payment
  shop: Shop
  highlighted: boolean
  onSelect: () => void
}

function formatDay(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })
}

export default function PaymentRow({ payment, shop, highlighted, onSelect }: Props) {
  return (
    <li data-shop-id={shop.id}>
      <button
        type="button"
        className={'payment-row' + (highlighted ? ' payment-row--highlighted' : '')}
        onClick={onSelect}
      >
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
