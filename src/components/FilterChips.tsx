// The row of filter chips. Date works; the other three are labels only for now.
const OTHER_CHIPS = ['Status', 'Payment method', 'Amount']

interface Props {
  dateLabel: string // the period in use, such as "This month"
  onOpenDate: () => void
}

function ChipFace({ label, selected = false }: { label: string; selected?: boolean }) {
  return (
    <span className={'chip__face' + (selected ? ' chip__face--selected' : '')}>
      {label}
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M7 10l5 5 5-5z" />
      </svg>
    </span>
  )
}

export default function FilterChips({ dateLabel, onOpenDate }: Props) {
  return (
    <div className="filter-chips">
      <button
        type="button"
        className="chip"
        aria-label={`Date: ${dateLabel}`}
        aria-haspopup="dialog"
        onClick={onOpenDate}
      >
        <ChipFace label={dateLabel} selected />
      </button>
      {OTHER_CHIPS.map((label) => (
        <button key={label} type="button" className="chip">
          <ChipFace label={label} />
        </button>
      ))}
    </div>
  )
}
