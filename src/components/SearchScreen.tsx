// The full search screen. Nothing typed: the latest payments. Typing: matching areas with
// their payments, and payments whose shop name matches. Uses the chosen period and category.
import { useEffect, useRef, useState } from 'react'
import type { Payment, Shop } from '../types'
import { filterPayments, matchNeighbourhoods, paymentsInNeighbourhood } from '../utils/filters'
import { countInPeriod, type PeriodId } from '../utils/period'
import { formatRupees, sumAmounts } from '../utils/totals'
import PaymentRow from './PaymentRow'
import SearchBar from './SearchBar'

// How many payments "Recent transactions" shows.
const RECENT_COUNT = 6

const PIN_ICON =
  'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'

interface Props {
  initialQuery: string
  payments: Payment[] // already narrowed to the chosen period and category
  shops: Shop[]
  shopsById: Map<string, Shop>
  period: PeriodId
  onSelectArea: (name: string) => void
  onSelectPayment: (shopId: string) => void
  onClose: () => void
}

const newestFirst = (a: Payment, b: Payment) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id)

export default function SearchScreen(props: Props) {
  const { payments, shops, shopsById, period, onSelectArea, onSelectPayment, onClose } = props
  const [query, setQuery] = useState(props.initialQuery)
  const inputRef = useRef<HTMLInputElement>(null)

  // Focus the field as the screen opens, so the phone shows its keyboard.
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const typed = query.trim()

  const rows = (list: Payment[]) => (
    <ul className="search-screen__rows">
      {list.map((p) => {
        const shop = shopsById.get(p.shopId)
        return shop ? (
          <PaymentRow
            key={p.id}
            payment={p}
            shop={shop}
            highlighted={false}
            onSelect={() => onSelectPayment(shop.id)}
          />
        ) : null
      })}
    </ul>
  )

  let content
  if (!typed) {
    content = (
      <section>
        <h2 className="search-screen__heading">Recent transactions</h2>
        {rows([...payments].sort(newestFirst).slice(0, RECENT_COUNT))}
      </section>
    )
  } else {
    // Areas that match and have payments, each with its own payments.
    const areas = matchNeighbourhoods(shops, typed)
      .map((name) => ({ name, list: paymentsInNeighbourhood(payments, shopsById, name).sort(newestFirst) }))
      .filter((a) => a.list.length > 0)
    // Payments whose shop name matches, unless they are already listed under a matching area.
    const shown = new Set(areas.flatMap((a) => a.list.map((p) => p.id)))
    const byShopName = filterPayments(payments, shopsById, typed)
      .filter((p) => !shown.has(p.id))
      .sort(newestFirst)

    if (areas.length === 0 && byShopName.length === 0) {
      content = <p className="search-screen__empty">No payments found in {typed}</p>
    } else {
      content = (
        <>
          {areas.length > 0 && (
            <section>
              <h2 className="search-screen__heading">Area</h2>
              <ul className="search-screen__rows">
                {areas.map((a) => (
                  <li key={a.name}>
                    <button type="button" className="payment-row" onClick={() => onSelectArea(a.name)}>
                      <span className="payment-row__avatar search-screen__area-icon">
                        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                          <path fill="currentColor" d={PIN_ICON} />
                        </svg>
                      </span>
                      <span className="payment-row__text">
                        <span className="payment-row__name">{a.name}</span>
                        <span className="payment-row__date">{countInPeriod(a.list.length, period)}</span>
                      </span>
                      <span className="payment-row__amount">{formatRupees(sumAmounts(a.list))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {areas.map((a) => (
            <section key={a.name}>
              <h2 className="search-screen__heading">Transactions in {a.name}</h2>
              {rows(a.list)}
            </section>
          ))}
          {byShopName.length > 0 && (
            <section>
              <h2 className="search-screen__heading">Transactions</h2>
              {rows(byShopName)}
            </section>
          )}
        </>
      )
    }
  }

  return (
    <div
      className="search-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Search transactions"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
    >
      <div className="search-screen__bar">
        <SearchBar mode="field" value={query} onChange={setQuery} onBack={onClose} inputRef={inputRef} />
      </div>
      <div className="search-screen__results">{content}</div>
    </div>
  )
}
