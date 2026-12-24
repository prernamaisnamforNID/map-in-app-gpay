// The Date pop-up: choose the period that the map and the list show.
import { useState } from 'react'
import { DEFAULT_PERIOD, PERIODS, type PeriodId } from '../utils/period'
import FilterPopup from './FilterPopup'

interface Props {
  period: PeriodId // the period in use now
  onApply: (period: PeriodId) => void
  onClose: () => void
}

export default function DateFilter({ period, onApply, onClose }: Props) {
  // The choice is only used once Apply is tapped.
  const [choice, setChoice] = useState(period)

  return (
    <FilterPopup
      title="Date"
      onApply={() => onApply(choice)}
      onClear={() => onApply(DEFAULT_PERIOD)}
      onClose={onClose}
    >
      {(titleId) => (
        <div role="radiogroup" aria-labelledby={titleId}>
          {PERIODS.map((p) => (
            <label key={p.id} className="filter-option">
              <input
                type="radio"
                name="period"
                value={p.id}
                checked={choice === p.id}
                autoFocus={period === p.id}
                onChange={() => setChoice(p.id)}
              />
              {p.label}
            </label>
          ))}
        </div>
      )}
    </FilterPopup>
  )
}
