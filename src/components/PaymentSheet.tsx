// The bottom sheet. It lists payments by month, or shows one payment's details on top of the
// list. Drag or tap the handle to move it between its two heights.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import backIcon from '../assets/back-icon.svg'
import type { Payment, Shop } from '../types'
import { formatRupees, totalsByMonth } from '../utils/totals'
import CategoryBar from './CategoryBar'
import PaymentRow from './PaymentRow'

// How far a drag must travel before it counts as a drag rather than a tap.
const DRAG_THRESHOLD = 6
// How far a drag must travel to switch state, even if released before the halfway point.
const SNAP_DISTANCE = 40
// Height of the handle when the sheet shows payment details.
const DETAILS_HANDLE_HEIGHT = 28

interface Props {
  payments: Payment[] // the payments the list shows
  headerName?: string | null // a tapped area or shop: month headers show this name in large type
  categoryBarArea?: string | null // a tapped ring: its spending by category shows under each header
  shopsById: Map<string, Shop>
  peekHeight: number // how much of the sheet shows when collapsed, in pixels
  expandedHeight?: number // how much shows when expanded; the whole sheet if not set
  expanded: boolean // pulled up; App keeps this so other parts can react to it
  onExpandedChange: (expanded: boolean) => void
  onSelectPayment: (paymentId: string) => void
  // Payment details, shown over the list. The list stays underneath, so it keeps its scroll position.
  details?: ReactNode
  detailsKey?: string // changes when another payment's details show
  onBack?: () => void
}

interface MonthGroup {
  key: string // YYYY-MM
  year: string
  month: string
  total: number
  payments: Payment[]
}

function groupByMonth(payments: Payment[]): MonthGroup[] {
  const sorted = [...payments].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
  const totals = totalsByMonth(payments)
  const groups: MonthGroup[] = []
  for (const p of sorted) {
    const key = p.date.slice(0, 7)
    let group = groups[groups.length - 1]
    if (!group || group.key !== key) {
      const [y, m] = key.split('-').map(Number)
      group = {
        key,
        year: String(y),
        month: new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long' }),
        total: totals.get(key) ?? 0,
        payments: [],
      }
      groups.push(group)
    }
    group.payments.push(p)
  }
  return groups
}

export default function PaymentSheet(props: Props) {
  const { payments, headerName, categoryBarArea, shopsById, peekHeight, expandedHeight, expanded, onExpandedChange } = props
  const { onSelectPayment, details, detailsKey, onBack } = props
  const sheetRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const detailsRef = useRef<HTMLDivElement>(null)
  const [sheetHeight, setSheetHeight] = useState(0)
  const [dragOffset, setDragOffset] = useState<number | null>(null)
  const drag = useRef<{ startY: number; startOffset: number; moved: boolean } | null>(null)
  const justDragged = useRef(false)

  useLayoutEffect(() => {
    const el = sheetRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setSheetHeight(el.offsetHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // A different list starts from the top.
  useEffect(() => {
    listRef.current?.scrollTo({ top: 0 })
  }, [payments])

  // Each payment's details start from the top.
  useEffect(() => {
    detailsRef.current?.scrollTo({ top: 0 })
  }, [detailsKey])

  const collapsedOffset = Math.max(0, sheetHeight - peekHeight)
  const expandedOffset = expandedHeight
    ? Math.min(collapsedOffset, Math.max(0, sheetHeight - expandedHeight))
    : 0
  const restingOffset = expanded ? expandedOffset : collapsedOffset
  const offset = dragOffset ?? restingOffset

  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    e.currentTarget.setPointerCapture(e.pointerId)
    justDragged.current = false
    drag.current = { startY: e.clientY, startOffset: restingOffset, moved: false }
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    if (!d) return
    const dy = e.clientY - d.startY
    if (Math.abs(dy) > DRAG_THRESHOLD) d.moved = true
    if (d.moved) setDragOffset(Math.min(collapsedOffset, Math.max(expandedOffset, d.startOffset + dy)))
  }

  function onPointerUp(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    drag.current = null
    if (!d || !d.moved) return
    justDragged.current = true
    const dy = e.clientY - d.startY
    if (dy <= -SNAP_DISTANCE) onExpandedChange(true)
    else if (dy >= SNAP_DISTANCE) onExpandedChange(false)
    else onExpandedChange(d.startOffset + dy < (expandedOffset + collapsedOffset) / 2)
    setDragOffset(null)
  }

  function onPointerCancel() {
    drag.current = null
    setDragOffset(null)
  }

  // A tap (or keyboard press) toggles the sheet; the click that follows a drag is ignored.
  function onClick() {
    if (justDragged.current) {
      justDragged.current = false
      return
    }
    onExpandedChange(!expanded)
  }

  const groups = groupByMonth(payments)
  const showingDetails = details != null
  const className = [
    'sheet',
    expanded ? 'sheet--expanded' : '',
    showingDetails ? 'sheet--details' : '',
    dragOffset !== null ? 'sheet--dragging' : '',
  ].join(' ')
  const what = showingDetails ? 'details' : 'list'
  // The details scroll inside the part of the sheet that shows when it is pulled up.
  const detailsHeight = Math.max(0, sheetHeight - expandedOffset - DETAILS_HANDLE_HEIGHT)

  return (
    <section
      ref={sheetRef}
      className={className}
      style={{
        transform: sheetHeight
          ? `translateY(${offset}px)`
          : `translateY(calc(100% - ${peekHeight}px))`,
      }}
      aria-label={showingDetails ? 'Payment details' : 'Payments'}
    >
      <button
        type="button"
        className="sheet__handle"
        aria-label={expanded ? `Collapse ${what}` : `Expand ${what}`}
        aria-expanded={expanded}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onClick}
      />
      {showingDetails && (
        <button type="button" className="sheet__back" aria-label="Back" onClick={onBack}>
          <img src={backIcon} width="24" height="24" alt="" />
        </button>
      )}
      <div className="sheet__body">
        <div ref={listRef} className="sheet__list" inert={showingDetails}>
          {groups.length === 0 && <p className="sheet__empty">No results</p>}
          {groups.map((g) => (
            <section key={g.key} className="month-group">
              <header className="month-header">
                {headerName ? (
                  // One area or shop: small month and year, large name.
                  <div>
                    <div className="month-header__year">{`${g.month} ${g.year}`}</div>
                    <div className="month-header__month">{headerName}</div>
                  </div>
                ) : (
                  <div>
                    <div className="month-header__year">{g.year}</div>
                    <div className="month-header__month">{g.month}</div>
                  </div>
                )}
                <div className="month-header__total">{formatRupees(g.total)}</div>
              </header>
              {categoryBarArea && <CategoryBar areaName={categoryBarArea} payments={g.payments} shopsById={shopsById} />}
              <ul className="month-group__rows">
                {g.payments.map((p) => {
                  const shop = shopsById.get(p.shopId)
                  return shop ? (
                    <PaymentRow key={p.id} payment={p} shop={shop} onSelect={() => onSelectPayment(p.id)} />
                  ) : null
                })}
              </ul>
            </section>
          ))}
        </div>
        {showingDetails && (
          <div ref={detailsRef} className="sheet__details" style={{ height: detailsHeight }}>
            {details}
          </div>
        )}
      </div>
    </section>
  )
}
