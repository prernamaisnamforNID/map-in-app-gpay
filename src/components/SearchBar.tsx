// The search bar. On the map it opens the search screen (and shows a chosen area with an X);
// on the search screen it is the text field, with a back arrow and an X to clear the text.
import type { RefObject } from 'react'

const BACK_ARROW = 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z'
const CLEAR_X =
  'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z'

const PLACEHOLDER = 'Search transactions'

function Icon({ path }: { path: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d={path} />
    </svg>
  )
}

type Props =
  | {
      // On the map: tapping the bar opens the search screen.
      mode: 'trigger'
      value: string // the chosen area, or '' for the placeholder
      onOpen: () => void
      onClear: () => void
    }
  | {
      // On the search screen: a text field.
      mode: 'field'
      value: string
      onChange: (value: string) => void
      onBack: () => void
      inputRef?: RefObject<HTMLInputElement | null>
    }

export default function SearchBar(props: Props) {
  if (props.mode === 'trigger') {
    const { value, onOpen, onClear } = props
    return (
      <div className="search-bar">
        <span className="search-bar__icon" aria-hidden="true">
          <Icon path={BACK_ARROW} />
        </span>
        <button
          type="button"
          className={'search-bar__trigger' + (value ? '' : ' search-bar__trigger--empty')}
          aria-label={value ? `Search transactions: ${value}` : PLACEHOLDER}
          onClick={onOpen}
        >
          {value || PLACEHOLDER}
        </button>
        {value && (
          <button type="button" className="search-bar__button" aria-label="Clear search" onClick={onClear}>
            <Icon path={CLEAR_X} />
          </button>
        )}
      </div>
    )
  }

  const { value, onChange, onBack, inputRef } = props
  return (
    <div className="search-bar">
      <button type="button" className="search-bar__button" aria-label="Back to map" onClick={onBack}>
        <Icon path={BACK_ARROW} />
      </button>
      <input
        ref={inputRef}
        className="search-bar__input"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        placeholder={PLACEHOLDER}
        aria-label={PLACEHOLDER}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="search-bar__button"
          aria-label="Clear text"
          onClick={() => {
            onChange('')
            inputRef?.current?.focus()
          }}
        >
          <Icon path={CLEAR_X} />
        </button>
      )}
    </div>
  )
}
