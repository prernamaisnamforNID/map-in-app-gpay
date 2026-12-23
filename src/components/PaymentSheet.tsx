// The bottom sheet that lists payments by month. Drag or tap the handle to expand or collapse it.
import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import type { Payment, Shop } from '../types'
import { formatRupees, totalsByMonth } from '../utils/totals'
import PaymentRow from './PaymentRow'

// How far a drag must travel before it counts as a drag rather than a tap.
const DRAG_THRESHOLD = 6
// How far a drag must travel to switch state, even if released before the halfway point.
const SNAP_DISTANCE = 40

interface Props {
  payments: Payment[]
  shopsById: Map<string, Shop>
  peekHeight: number // how much of the sheet shows when collapsed, in pixels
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

export default function PaymentSheet({ payments, shopsById, peekHeight }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const [sheetHeight, setSheetHeight] = useState(0)
  const [expanded, setExpanded] = useState(false)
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

  const collapsedOffset = Math.max(0, sheetHeight - peekHeight)
  const restingOffset = expanded ? 0 : collapsedOffset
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
    if (d.moved) setDragOffset(Math.min(collapsedOffset, Math.max(0, d.startOffset + dy)))
  }

  function onPointerUp(e: PointerEvent<HTMLButtonElement>) {
    const d = drag.current
    drag.current = null
    if (!d || !d.moved) return
    justDragged.current = true
    const dy = e.clientY - d.startY
    if (dy <= -SNAP_DISTANCE) setExpanded(true)
    else if (dy >= SNAP_DISTANCE) setExpanded(false)
    else setExpanded(d.startOffset + dy < collapsedOffset / 2)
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
    setExpanded((x) => !x)
  }

  const groups = groupByMonth(payments)
  const className = [
    'sheet',
    expanded ? 'sheet--expanded' : '',
    dragOffset !== null ? 'sheet--dragging' : '',
  ].join(' ')

  return (
    <section
      ref={sheetRef}
      className={className}
      style={{
        transform: sheetHeight
          ? `translateY(${offset}px)`
          : `translateY(calc(100% - ${peekHeight}px))`,
      }}
      aria-label="Payments"
    >
      <button
        type="button"
        className="sheet__handle"
        aria-label={expanded ? 'Collapse list' : 'Expand list'}
        aria-expanded={expanded}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onClick={onClick}
      />
      <div className="sheet__list">
        {groups.map((g) => (
          <section key={g.key} className="month-group">
            <header className="month-header">
              <div>
                <div className="month-header__year">{g.year}</div>
                <div className="month-header__month">{g.month}</div>
              </div>
              <div className="month-header__total">{formatRupees(g.total)}</div>
            </header>
            <ul className="month-group__rows">
              {g.payments.map((p) => {
                const shop = shopsById.get(p.shopId)
                return shop ? <PaymentRow key={p.id} payment={p} shop={shop} /> : null
              })}
            </ul>
          </section>
        ))}
      </div>
    </section>
  )
}
