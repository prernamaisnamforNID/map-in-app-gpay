// The ring drawn on the map for one neighbourhood: total in the centre, segments by category share.
import { CATEGORIES, CATEGORY_IDS, type CategoryId } from '../types'
import { formatRupeesCompact } from '../utils/totals'

// Width of the coloured ring, in pixels.
const STROKE = 6

interface Props {
  name: string
  total: number
  byCategory: Record<CategoryId, number>
  size: number // diameter in pixels
  selected: boolean
  onSelect: () => void
}

export default function AreaRing({ name, total, byCategory, size, selected, onSelect }: Props) {
  const r = (size - STROKE) / 2
  const circumference = 2 * Math.PI * r
  // Each segment starts where the previous one ended.
  const segments = CATEGORY_IDS.filter((c) => byCategory[c] > 0).reduce<
    { category: CategoryId; length: number; start: number }[]
  >((list, c) => {
    const prev = list[list.length - 1]
    const start = prev ? prev.start + prev.length : 0
    return [...list, { category: c, length: (byCategory[c] / total) * circumference, start }]
  }, [])

  return (
    <button
      type="button"
      className={'area-ring' + (selected ? ' area-ring--selected' : '')}
      style={{ width: size, height: size }}
      aria-label={name}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <svg className="area-ring__svg" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {segments.map((s) => (
          <circle
            key={s.category}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={CATEGORIES[s.category].colour}
            strokeWidth={STROKE}
            strokeDasharray={`${s.length} ${circumference - s.length}`}
            strokeDashoffset={-s.start}
          />
        ))}
      </svg>
      <span className="area-ring__total">{formatRupeesCompact(total)}</span>
      {selected && <span className="area-ring__name">{name}</span>}
    </button>
  )
}
