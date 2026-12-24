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
  onSelect: () => void
}

export function PinMemory({ memory, onSelect }: PinProps) {
  const hasPhotos = memory.photos.some((p) => p !== null)
  return (
    // The pin itself is the labelled button; this does the same when tapped.
    <button type="button" className="pin-memory" tabIndex={-1} aria-hidden="true" onClick={onSelect}>
      {BACK_TO_FRONT.map((i) => {
        const photoId = memory.photos[i]
        if (photoId === null) return null
        return <PhotoCard key={i} photoId={photoId} className="photo-card--pin" style={place(PIN_PHOTOS[i], 66, 74)} />
      })}
      {memory.note.trim() && (
        <span
          className="pin-memory__note"
          style={{ ...place(hasPhotos ? PIN_NOTE : PIN_NOTE_ALONE, 44, 42), background: NOTE_COLOURS[memory.noteColour] }}
        >
          <span />
          <span />
          <span />
        </span>
      )}
    </button>
  )
}
