// The playful parts of a payment memory, shared by the scrapbook, the payment details and the pin:
// a photo in a white card, and a sticky note with tape.
import type { CSSProperties } from 'react'
import { NOTE_COLOURS, photoName, photoUrl, type NoteColour } from '../utils/memories'

interface PhotoCardProps {
  photoId: number
  className?: string
  style?: CSSProperties
}

export function PhotoCard({ photoId, className = '', style }: PhotoCardProps) {
  return (
    <div className={`photo-card ${className}`} style={style}>
      <img className="photo-card__img" src={photoUrl(photoId)} alt={photoName(photoId)} draggable={false} />
    </div>
  )
}

interface StickyNoteProps {
  text: string
  colour: NoteColour
  placeholder?: string
  className?: string
  style?: CSSProperties
}

export function StickyNote({ text, colour, placeholder, className = '', style }: StickyNoteProps) {
  return (
    <div className={`sticky-note ${className}`} style={{ ...style, background: NOTE_COLOURS[colour] }}>
      <span className="sticky-note__tape" />
      <p className={'sticky-note__text' + (text ? '' : ' sticky-note__text--placeholder')}>{text || placeholder}</p>
    </div>
  )
}
