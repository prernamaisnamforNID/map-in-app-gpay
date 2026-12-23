// A single shop marker on the map: white bubble with the category icon and the total spent there.
import { CATEGORIES, type CategoryId } from '../types'
import { formatRupees } from '../utils/totals'
import CategoryIcon from './CategoryIcon'

interface Props {
  category: CategoryId
  total: number
}

export default function ShopPin({ category, total }: Props) {
  return (
    <div className="shop-pin">
      <span className="shop-pin__icon" style={{ background: CATEGORIES[category].colour }}>
        <CategoryIcon category={category} size={14} colour="#ffffff" />
      </span>
      <span className="shop-pin__total">{formatRupees(total)}</span>
    </div>
  )
}
