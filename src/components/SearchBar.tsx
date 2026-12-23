// The search input for finding payments by receiver name.
interface Props {
  value: string
  onChange: (value: string) => void
}

export default function SearchBar({ value, onChange }: Props) {
  return (
    <div className="search-bar">
      <span className="search-bar__icon" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24">
          <path fill="currentColor" d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
        </svg>
      </span>
      <input
        className="search-bar__input"
        type="search"
        placeholder="Search transactions"
        aria-label="Search transactions"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
