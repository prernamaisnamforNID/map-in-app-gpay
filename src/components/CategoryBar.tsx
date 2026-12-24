// Under a tapped area's header: its spending split by category, so the list matches the ring.
// For reading only. Segments are always drawn in the same order, and a category with no spending
// has zero width, so a new ring makes segments slide, grow or shrink rather than jump.
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { CATEGORIES, CATEGORY_IDS, type Payment, type Shop } from '../types'
import { formatRupees, sumAmounts, totalsByCategory } from '../utils/totals'

const GAP = 2 // px between segments
const MIN_SEGMENT = 4 // px; very small segments get this, taken from the largest

interface Props {
  areaName: string
  payments: Payment[] // the area's payments under this header
  shopsById: Map<string, Shop>
}

export default function CategoryBar({ areaName, payments, shopsById }: Props) {
  const barRef = useRef<HTMLDivElement>(null)
  // Only used to decide which segments are too small to see; widths themselves are in %.
  const [barWidth, setBarWidth] = useState(342)

  useLayoutEffect(() => {
    const el = barRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setBarWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const total = sumAmounts(payments)
  if (total <= 0) return null
  const totals = totalsByCategory(payments, shopsById)
  const present = CATEGORY_IDS.filter((c) => totals[c] > 0)
  const gaps = GAP * (present.length - 1)
  const share = (c: (typeof present)[number]) => totals[c] / total
  const small = present.filter((c) => share(c) * (barWidth - gaps) < MIN_SEGMENT)
  const largest = present.reduce((a, b) => (totals[b] > totals[a] ? b : a), present[0])

  function width(c: (typeof CATEGORY_IDS)[number]): string {
    if (!present.includes(c)) return '0px'
    if (small.includes(c) && c !== largest) return `${MIN_SEGMENT}px`
    if (c === largest) {
      const f = share(c) + small.filter((s) => s !== c).reduce((sum, s) => sum + share(s), 0)
      const taken = MIN_SEGMENT * small.filter((s) => s !== c).length
      return `calc((100% - ${gaps}px) * ${f} - ${taken}px)`
    }
    return `calc((100% - ${gaps}px) * ${share(c)})`
  }

  const label =
    `${areaName} spending: ` + present.map((c) => `${CATEGORIES[c].shortLabel} ${formatRupees(totals[c])}`).join(', ')

  return (
    <div className="category-bar">
      <div ref={barRef} className="category-bar__bar" role="img" aria-label={label}>
        {CATEGORY_IDS.map((c) => (
          <span
            key={c}
            className="category-bar__segment"
            style={
              {
                width: width(c),
                marginLeft: present.indexOf(c) > 0 ? GAP : 0,
                background: CATEGORIES[c].colour,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <ul className="category-bar__totals">
        {present.map((c) => (
          <li key={c} className="category-bar__item">
            <span className="category-bar__dot" style={{ background: CATEGORIES[c].colour }} />
            <span className="category-bar__name">{CATEGORIES[c].shortLabel}</span>
            <span className="category-bar__amount">{formatRupees(totals[c])}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
