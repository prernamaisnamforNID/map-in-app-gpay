// A single shop marker on the map: white bubble with the category icon and the total spent there.
import type { CSSProperties } from 'react'
import { CATEGORIES, type CategoryId } from '../types'
import { formatRupees } from '../utils/totals'
import CategoryIcon from './CategoryIcon'

interface Props {
  name: string
  category: CategoryId
  total: number
  selected: boolean
  onSelect: () => void
}

export default function ShopPin({ name, category, total, selected, onSelect }: Props) {
  const colour = CATEGORIES[category].colour
  return (
    <button
      type="button"
      className={'shop-pin' + (selected ? ' shop-pin--selected' : '')}
      style={{ '--pin-colour': colour } as CSSProperties}
      aria-label={name}
      aria-pressed={selected}
      onClick={onSelect}
    >
      {/* Bubble and arrow are one shape, so they share one shadow and outline. */}
      <span className="shop-pin__bubble">
        <span className="shop-pin__icon" style={{ background: colour }}>
          <CategoryIcon category={category} size={14} colour="#ffffff" />
        </span>
        <span className="shop-pin__total">{formatRupees(total)}</span>
      </span>
      {selected && <span className="shop-pin__name">{name}</span>}
    </button>
  )
}
