// The strip on the map that says which colour and icon is which category.
// It is not a control: taps and drags pass through it to the map.
import { CATEGORIES, CATEGORY_IDS } from '../types'
import CategoryIcon from './CategoryIcon'

export default function CategoryLegend() {
  return (
    <ul className="category-legend" aria-label="Categories">
      {CATEGORY_IDS.map((id) => (
        <li key={id} className="category-legend__item">
          <span className="category-legend__icon" style={{ background: CATEGORIES[id].colour }}>
            <CategoryIcon category={id} size={12} colour="#ffffff" />
          </span>
          {CATEGORIES[id].shortLabel}
        </li>
      ))}
    </ul>
  )
}
