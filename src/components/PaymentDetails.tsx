// Full details of one payment, shown in the bottom sheet in place of the list.
// The back arrow belongs to the sheet, so it stays in place while the details scroll.
import completedIcon from '../assets/completed-icon.svg'
import havingIssuesIcon from '../assets/having-issues-icon.svg'
import shareIcon from '../assets/share-icon.svg'
import { CATEGORIES, type Payment, type Shop } from '../types'
import { formatDateTime, formatDay } from '../utils/dates'
import { formatRupees } from '../utils/totals'
import CategoryIcon from './CategoryIcon'

interface Props {
  payment: Payment
  shop: Shop
  pastPayments: Payment[] // earlier payments at the same shop, newest first, from any date
  onSelectPast: (paymentId: string) => void
}

export default function PaymentDetails({ payment, shop, pastPayments, onSelectPast }: Props) {
  const rows: [string, string][] = [
    ['Date and time', formatDateTime(payment.date, payment.time)],
    ['Area', `${shop.neighbourhood}, Bengaluru`],
    ['Paid with', payment.paymentMethod],
    ['UPI transaction ID', payment.upiTransactionId],
    ['Google transaction ID', payment.googleTransactionId],
  ]

  return (
    <div className="details">
      <div className="details__summary">
        <span className="details__icon" style={{ background: CATEGORIES[shop.category].colour }}>
          <CategoryIcon category={shop.category} size={26} colour="#ffffff" />
        </span>
        <p className="details__paid-to">Paid to {shop.name}</p>
        <p className="details__amount">{formatRupees(payment.amount)}</p>
        <p className="details__status">
          <img src={completedIcon} width="16" height="16" alt="" />
          {payment.status}
        </p>
      </div>

      <dl className="details__section">
        {rows.map(([label, value]) => (
          <div key={label} className="details__row">
            <dt className="details__label">{label}</dt>
            <dd className="details__value">{value}</dd>
          </div>
        ))}
      </dl>

      {pastPayments.length > 0 && (
        <section className="details__section" aria-labelledby="past-payments-title">
          <h3 id="past-payments-title" className="details__heading">
            Past payments at this shop
          </h3>
          <ul className="details__past">
            {pastPayments.map((p) => (
              <li key={p.id}>
                <button type="button" className="details__row details__row--button" onClick={() => onSelectPast(p.id)}>
                  <span className="details__label">{formatDay(p.date)}</span>
                  <span className="details__value">{formatRupees(p.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Share and Having issues? do nothing for now. */}
      <div className="details__actions">
        <button type="button" className="details__action">
          <img src={shareIcon} width="18" height="18" alt="" />
          Share
        </button>
        <button type="button" className="details__action">
          <img src={havingIssuesIcon} width="18" height="18" alt="" />
          Having issues?
        </button>
      </div>
    </div>
  )
}
