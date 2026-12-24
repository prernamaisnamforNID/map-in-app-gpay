// The Category pop-up: tick one or more categories. Nothing ticked means all categories.
import { useState } from 'react'
import { CATEGORIES, CATEGORY_IDS, type CategoryId } from '../types'
import CategoryIcon from './CategoryIcon'
import FilterPopup from './FilterPopup'

interface Props {
  categories: CategoryId[] // the categories in use now
  onApply: (categories: CategoryId[]) => void
  onClose: () => void
}

export default function CategoryFilter({ categories, onApply, onClose }: Props) {
  // The ticks are only used once Apply is tapped.
  const [ticked, setTicked] = useState<CategoryId[]>(categories)

  function toggle(id: CategoryId) {
    setTicked((list) => (list.includes(id) ? list.filter((c) => c !== id) : [...list, id]))
  }

  return (
    <FilterPopup
      title="Category"
      onApply={() => onApply(CATEGORY_IDS.filter((c) => ticked.includes(c)))}
      onClear={() => onApply([])}
      onClose={onClose}
    >
      {(titleId) => (
        <div role="group" aria-labelledby={titleId}>
          {CATEGORY_IDS.map((id, i) => (
            <label key={id} className="filter-option filter-option--icon">
              <span className="filter-option__icon" style={{ background: CATEGORIES[id].colour }}>
                <CategoryIcon category={id} size={18} colour="#ffffff" />
              </span>
              <span className="filter-option__label">{CATEGORIES[id].shortLabel}</span>
              <input
                type="checkbox"
                checked={ticked.includes(id)}
                autoFocus={i === 0}
                onChange={() => toggle(id)}
              />
            </label>
          ))}
        </div>
      )}
    </FilterPopup>
  )
}
