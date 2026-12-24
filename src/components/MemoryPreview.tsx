// A saved memory shown outside the scrapbook: as a strip in the payment details (Figma screen 48)
// and as a small stack of photos above the shop's pin on the map (screen 47).
// Both use a fixed arrangement; the positions people drag to are used only in the scrapbook.
import type { CSSProperties } from 'react'
import { NOTE_COLOURS, type Memory } from '../utils/memories'
import { PhotoCard, StickyNote } from './MemoryPieces'

interface Slot {
  x: number
  y: number
  tilt: number
}

function place(slot: Slot, w: number, h: number): CSSProperties {
  return { left: slot.x - w / 2, top: slot.y - h / 2, width: w, height: h, transform: `rotate(${slot.tilt}deg)` }
}

// Photo 1, 2 and 3, drawn back to front as Photo 3, 2, 1, with the note on top.
const BACK_TO_FRONT = [2, 1, 0]

// Payment details: a 176px tall strip of the board.
const STRIP_PHOTOS: Slot[] = [
  { x: 76, y: 98, tilt: -9 },
  { x: 160, y: 78, tilt: 3 },
  { x: 254, y: 84, tilt: 10 },
]
const STRIP_NOTE: Slot = { x: 316, y: 110, tilt: -4 }

interface StripProps {
  memory: Memory
  onOpen: () => void
}

export function MemoryStrip({ memory, onOpen }: StripProps) {
  return (
    <button type="button" className="memory-strip" aria-label="Open your memory" onClick={onOpen}>
      <span className="memory-strip__stage">
        {BACK_TO_FRONT.map((i) => {
          const photoId = memory.photos[i]
          if (photoId === null) return null
          return <PhotoCard key={i} photoId={photoId} className="photo-card--strip" style={place(STRIP_PHOTOS[i], 96, 112)} />
        })}
        {memory.note.trim() && (
          <StickyNote
            text={memory.note}
            colour={memory.noteColour}
            className="sticky-note--strip"
            style={place(STRIP_NOTE, 112, 96)}
          />
        )}
      </span>
    </button>
  )
}

// How far apart the photos start rising after a memory is saved, in ms.
const RISE_STAGGER = 80

// Map pin: positions are from the arrow tip (the shop's location), so the pin itself is untouched.
const PIN_PHOTOS: Slot[] = [
  { x: 21, y: -62, tilt: -3 },
  { x: 48, y: -66, tilt: 9 },
  { x: 6, y: -51, tilt: -12 },
]
const PIN_NOTE: Slot = { x: 71, y: -58, tilt: 8 }
// With no photos, the tiny note takes the first photo's place.
const PIN_NOTE_ALONE: Slot = { x: 21, y: -62, tilt: 8 }

interface PinProps {
  memory: Memory
  selected: boolean // the back photos spread a little while the pin is selected
  reveal: 'waiting' | 'rising' | null // just saved: hidden until the map arrives, then rising
  onSelect: () => void
}

export function PinMemory({ memory, selected, reveal, onSelect }: PinProps) {
  const hasPhotos = memory.photos.some((p) => p !== null)
  // Photo 1 rises first, then 2 and 3, then the note.
  const riseOrder = memory.photos.map((_, i) => memory.photos.slice(0, i).filter((q) => q !== null).length)
  const photoCount = memory.photos.filter((p) => p !== null).length
  const className = [
    'pin-memory',
    selected ? 'pin-memory--selected' : '',
    reveal ? `pin-memory--${reveal}` : '',
  ].join(' ')
  return (
    // The pin itself is the labelled button; this does the same when tapped.
    <button type="button" className={className} tabIndex={-1} aria-hidden="true" onClick={onSelect}>
      {BACK_TO_FRONT.map((i) => {
        const photoId = memory.photos[i]
        if (photoId === null) return null
        return (
          <PhotoCard
            key={i}
            photoId={photoId}
            className={`photo-card--pin pin-memory__photo-${i + 1}`}
            style={{ ...place(PIN_PHOTOS[i], 66, 74), animationDelay: `${riseOrder[i] * RISE_STAGGER}ms` }}
          />
        )
      })}
      {memory.note.trim() && (
        <span
          className="pin-memory__note"
          style={{
            ...place(hasPhotos ? PIN_NOTE : PIN_NOTE_ALONE, 44, 42),
            background: NOTE_COLOURS[memory.noteColour],
            animationDelay: `${photoCount * RISE_STAGGER}ms`,
          }}
        >
          <span />
          <span />
          <span />
        </span>
      )}
    </button>
  )
}
