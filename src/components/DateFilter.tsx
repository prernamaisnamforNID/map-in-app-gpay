// The Date pop-up: choose the period that the map and the list show.
import { useEffect, useRef, useState } from 'react'
import { DEFAULT_PERIOD, PERIODS, type PeriodId } from '../utils/period'

interface Props {
  period: PeriodId // the period in use now
  onApply: (period: PeriodId) => void
  onClose: () => void
}

export default function DateFilter({ period, onApply, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  // The choice is only used once Apply is tapped.
  const [choice, setChoice] = useState(period)

  // showModal keeps the keyboard inside the pop-up and closes it with Escape.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="filter-popup"
      aria-labelledby="date-filter-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        // A tap on the dark overlay lands on the dialog itself, not on its content.
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <form
        className="filter-popup__content"
        onSubmit={(e) => {
          e.preventDefault()
          onApply(choice)
        }}
      >
        <header className="filter-popup__header">
          <h2 id="date-filter-title" className="filter-popup__title">
            Date
          </h2>
          <button type="button" className="filter-popup__close" aria-label="Close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
              />
            </svg>
          </button>
        </header>
        <div role="radiogroup" aria-labelledby="date-filter-title">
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
        <div className="filter-popup__actions">
          <button
            type="button"
            className="popup-button"
            onClick={() => onApply(DEFAULT_PERIOD)}
          >
            Clear all
          </button>
          <button type="submit" className="popup-button popup-button--main">
            Apply
          </button>
        </div>
      </form>
    </dialog>
  )
}
