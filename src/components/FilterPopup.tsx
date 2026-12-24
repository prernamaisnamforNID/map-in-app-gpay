// The frame shared by the filter pop-ups: slides up over a dark overlay, with a title,
// a close button, the choices, and Clear all and Apply.
import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Props {
  title: string
  onApply: () => void
  onClear: () => void
  onClose: () => void
  children: (titleId: string) => ReactNode // the choices; given the title's id for labelling
}

export default function FilterPopup({ title, onApply, onClear, onClose, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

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
      aria-labelledby={titleId}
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
          onApply()
        }}
      >
        <header className="filter-popup__header">
          <h2 id={titleId} className="filter-popup__title">
            {title}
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
        {children(titleId)}
        <div className="filter-popup__actions">
          <button type="button" className="popup-button" onClick={onClear}>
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
