// The row of filter chips. Labels only for now; the options come later.
const CHIPS = ['Status', 'Payment method', 'Date', 'Amount']

export default function FilterChips() {
  return (
    <div className="filter-chips">
      {CHIPS.map((label) => (
        <button key={label} type="button" className="chip">
          <span className="chip__face">
            {label}
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="currentColor" d="M7 10l5 5 5-5z" />
            </svg>
          </span>
        </button>
      ))}
    </div>
  )
}
