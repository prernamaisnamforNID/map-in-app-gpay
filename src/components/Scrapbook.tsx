// "Add a memory": a scrapbook over the whole app where people put up to three photos and one
// sticky note on a payment. Photos come from our own "Your photos" panel (sample drawings).
// Dragging uses pointer events, not HTML drag and drop, so it works the same with touch and a mouse.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import addIcon from '../assets/add-icon.svg'
import changePhotosIcon from '../assets/change-photos-icon.svg'
import closeIcon from '../assets/close-icon.svg'
import editNoteIcon from '../assets/edit-note-icon.svg'
import tickIcon from '../assets/tick-icon.svg'
import {
  DEFAULT_PHOTO_SPOTS,
  MAX_PHOTOS,
  NOTE_COLOURS,
  NOTE_COLOUR_IDS,
  NOTE_MAX_LENGTH,
  PHOTOS,
  hasContent,
  photoUrl,
  type Memory,
  type NoteColour,
  type Spot,
} from '../utils/memories'
import { PhotoCard, StickyNote } from './MemoryPieces'

// The board is laid out on a 390px wide stage (the Figma frame), centred on wider screens.
const STAGE_WIDTH = 390
// While choosing photos (Figma screen 43): the three tilted spots and the note.
const PICK_SPOTS = [
  { x: 90, y: 130, tilt: -7 },
  { x: 196, y: 116, tilt: 3 },
  { x: 300, y: 134, tilt: 9 },
]
const PICK_SPOT_SIZE = { w: 120, h: 140 }
const PICK_NOTE = { x: 200, y: 262, tilt: -4 }
const PICK_NOTE_SIZE = { w: 132, h: 104 }
// Finished layout (screen 46). Positions are kept in the memory, because people can move things.
const PHOTO_SIZE = { w: 144, h: 168 }
const PHOTO_TILTS = [-10, 4, 12]
const NOTE_SIZE = { w: 196, h: 148 }
const NOTE_TILT = 3
// Drawing order, back to front.
const PICK_ORDER = [2, 0, 1]
const FINISHED_ORDER = [2, 1, 0]
// The lifted photo while it is dragged (screen 44).
const GHOST_SIZE = { w: 128, h: 148 }
const GHOST_TILT = 6
// On touch, a short press and hold starts a drag; moving sooner is a normal scroll.
const HOLD_MS = 300
const MOVE_SLOP = 6
// How close to an empty spot a photo must be dropped to land in it.
const DROP_DISTANCE = 140
const NOTE_PLACEHOLDER = 'Tap to write a note…'
const COLOUR_NAMES: Record<NoteColour, string> = { yellow: 'Yellow', green: 'Green', blue: 'Blue', pink: 'Pink' }

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  memory: Memory
  title: string // shop name and date, shown on the board
  onClose: () => void
  onSave: (memory: Memory) => void
}

// A press on a photo in the panel, which may become a tap or a drag.
interface Press {
  photoId: number
  pointerId: number
  touch: boolean
  startX: number
  startY: number
  cell: DOMRect
  fx: number // where the photo was grabbed, as a fraction of its width and height
  fy: number
  timer: number | undefined
  active: boolean // dragging
}

interface Ghost {
  photoId: number
  x: number
  y: number
  fx: number
  fy: number
  target: number | null // the empty spot that turns blue
  returnTo: DOMRect | null // set while it slides back to the panel
}

// A photo or the note being moved on the finished board.
interface Move {
  item: number | 'note'
  pointerId: number
  startX: number
  startY: number
  from: Spot
  moved: boolean
}

// Keeps an item's centre inside the board, allowing for its tilt.
function clampSpot(spot: Spot, size: { w: number; h: number }, tilt: number, board: { w: number; h: number }): Spot {
  const a = (Math.abs(tilt) * Math.PI) / 180
  const hw = (size.w * Math.cos(a) + size.h * Math.sin(a)) / 2
  const hh = (size.w * Math.sin(a) + size.h * Math.cos(a)) / 2
  const offset = (board.w - STAGE_WIDTH) / 2 // the stage is centred on the board
  const clamp = (v: number, min: number, max: number) => (min > max ? (min + max) / 2 : Math.min(max, Math.max(min, v)))
  return {
    x: clamp(spot.x, hw - offset, board.w - offset - hw),
    y: clamp(spot.y, hh, board.h - hh),
  }
}

function place(spot: { x: number; y: number }, size: { w: number; h: number }, tilt: number): CSSProperties {
  return {
    left: spot.x - size.w / 2,
    top: spot.y - size.h / 2,
    width: size.w,
    height: size.h,
    transform: `rotate(${tilt}deg)`,
  }
}

export default function Scrapbook({ memory, title, onClose, onSave }: Props) {
  const [draft, setDraft] = useState(memory)
  // The photo panel is open while choosing photos; closed shows the finished layout.
  const [picking, setPicking] = useState(() => !hasContent(memory))
  const [editingNote, setEditingNote] = useState(false)
  const [ghost, setGhost] = useState<Ghost | null>(null)
  const [movingItem, setMovingItem] = useState<number | 'note' | null>(null)
  // The spot a photo was just dragged into: it settles from the dragged size and tilt.
  const [droppedSpot, setDroppedSpot] = useState<number | null>(null)
  const [board, setBoard] = useState({ w: STAGE_WIDTH, h: 560 })
  // Size of the visible part of the screen while the keyboard is open.
  const [viewport, setViewport] = useState<{ top: number; height: number } | null>(null)

  const draftRef = useRef(draft)
  const boardRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pressRef = useRef<Press | null>(null)
  const ghostRef = useRef<Ghost | null>(null)
  const moveRef = useRef<Move | null>(null)
  const closeTimer = useRef<number | undefined>(undefined)
  // Whether the last press on the note moved it, so its click does not open it for writing.
  const noteWasMoved = useRef(false)

  useLayoutEffect(() => {
    draftRef.current = draft
    ghostRef.current = ghost
  })

  const used = draft.photos.filter((p): p is number => p !== null)
  const full = used.length >= MAX_PHOTOS

  // The board's size, for keeping moved photos and the note inside it.
  useEffect(() => {
    const el = boardRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setBoard({ w: el.clientWidth, h: el.clientHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // While typing on the note, fit the scrapbook above the phone's keyboard.
  useEffect(() => {
    const vv = window.visualViewport
    if (!editingNote || !vv) return
    const update = () => setViewport({ top: vv.offsetTop, height: vv.height })
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
      setViewport(null)
    }
  }, [editingNote])

  // Once a drag has started on touch, stop the panel from scrolling under the finger.
  useEffect(() => {
    const stopScroll = (e: TouchEvent) => {
      if (pressRef.current?.active) e.preventDefault()
    }
    window.addEventListener('touchmove', stopScroll, { passive: false })
    return () => {
      window.removeEventListener('touchmove', stopScroll)
      window.clearTimeout(closeTimer.current)
    }
  }, [])

  // Puts a photo in a spot. When the third spot fills, the panel closes on its own.
  function addPhoto(photoId: number, spot?: number) {
    const current = draftRef.current
    const index = spot ?? current.photos.indexOf(null)
    if (index < 0 || current.photos[index] !== null || current.photos.includes(photoId)) return
    setDroppedSpot(spot ?? null)
    const photos = [...current.photos]
    photos[index] = photoId
    const photoSpots = [...current.photoSpots]
    photoSpots[index] = { ...DEFAULT_PHOTO_SPOTS[index] }
    const next = { ...current, photos, photoSpots }
    draftRef.current = next
    setDraft(next)
    if (photos.every((p) => p !== null)) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = window.setTimeout(() => setPicking(false), reduceMotion() ? 0 : 350)
    }
  }

  function removePhoto(photoId: number) {
    setDraft((d) => ({ ...d, photos: d.photos.map((p) => (p === photoId ? null : p)) }))
  }

  // The empty spot nearest the pointer, if the pointer is over the board and close enough.
  function targetSpot(x: number, y: number): number | null {
    const stage = stageRef.current?.getBoundingClientRect()
    const panel = panelRef.current?.getBoundingClientRect()
    if (!stage || (panel && y >= panel.top)) return null
    let best: number | null = null
    let bestDistance = DROP_DISTANCE
    draftRef.current.photos.forEach((p, i) => {
      if (p !== null) return
      const d = Math.hypot(x - (stage.left + PICK_SPOTS[i].x), y - (stage.top + PICK_SPOTS[i].y))
      if (d < bestDistance) {
        bestDistance = d
        best = i
      }
    })
    return best
  }

  function startDrag(press: Press, x: number, y: number) {
    press.active = true
    const g = { photoId: press.photoId, x, y, fx: press.fx, fy: press.fy, target: targetSpot(x, y), returnTo: null }
    ghostRef.current = g
    setGhost(g)
  }

  function endPress() {
    const press = pressRef.current
    if (press) window.clearTimeout(press.timer)
    pressRef.current = null
    window.removeEventListener('pointermove', onWindowMove)
    window.removeEventListener('pointerup', onWindowUp)
    window.removeEventListener('pointercancel', onWindowCancel)
  }

  // Dropped away from a spot: the photo slides back to the panel.
  function sendBack(cell: DOMRect) {
    const g = ghostRef.current
    if (!g || reduceMotion()) {
      setGhost(null)
      return
    }
    setGhost({ ...g, target: null, returnTo: cell })
    window.setTimeout(() => setGhost(null), 220)
  }

  function onWindowMove(e: globalThis.PointerEvent) {
    const press = pressRef.current
    if (!press || e.pointerId !== press.pointerId) return
    if (!press.active) {
      const moved = Math.hypot(e.clientX - press.startX, e.clientY - press.startY) > MOVE_SLOP
      if (!moved) return
      // A mouse drags straight away. On touch, moving before the hold is a scroll.
      if (press.touch) endPress()
      else startDrag(press, e.clientX, e.clientY)
      return
    }
    const g = ghostRef.current
    if (!g) return
    const next = { ...g, x: e.clientX, y: e.clientY, target: targetSpot(e.clientX, e.clientY) }
    ghostRef.current = next
    setGhost(next)
  }

  function onWindowUp(e: globalThis.PointerEvent) {
    const press = pressRef.current
    if (!press || e.pointerId !== press.pointerId) return
    endPress()
    if (press.active) {
      const target = targetSpot(e.clientX, e.clientY)
      if (target !== null) {
        addPhoto(press.photoId, target)
        setGhost(null)
      } else {
        sendBack(press.cell)
      }
      return
    }
    // A tap adds the photo to the next empty spot, or takes a used photo off the board.
    if (draftRef.current.photos.includes(press.photoId)) removePhoto(press.photoId)
    else addPhoto(press.photoId)
  }

  function onWindowCancel(e: globalThis.PointerEvent) {
    const press = pressRef.current
    if (!press || e.pointerId !== press.pointerId) return
    endPress()
    if (press.active) sendBack(press.cell)
  }

  function onPhotoPointerDown(e: PointerEvent<HTMLButtonElement>, photoId: number) {
    if (pressRef.current || ghostRef.current || (e.pointerType === 'mouse' && e.button !== 0)) return
    const isUsed = draftRef.current.photos.includes(photoId)
    const canDrag = !isUsed && draftRef.current.photos.includes(null)
    const cell = e.currentTarget.getBoundingClientRect()
    const press: Press = {
      photoId,
      pointerId: e.pointerId,
      touch: e.pointerType !== 'mouse',
      startX: e.clientX,
      startY: e.clientY,
      cell,
      fx: (e.clientX - cell.left) / cell.width,
      fy: (e.clientY - cell.top) / cell.height,
      timer: undefined,
      active: false,
    }
    if (press.touch && canDrag) {
      press.timer = window.setTimeout(() => {
        if (pressRef.current === press) startDrag(press, press.startX, press.startY)
      }, HOLD_MS)
    }
    if (!canDrag) press.touch = true // no drag: any movement just ends the press
    pressRef.current = press
    window.addEventListener('pointermove', onWindowMove)
    window.addEventListener('pointerup', onWindowUp)
    window.addEventListener('pointercancel', onWindowCancel)
  }

  // Moving photos and the note around the finished board.
  function onItemPointerDown(e: PointerEvent<HTMLElement>, item: number | 'note') {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const d = draftRef.current
    moveRef.current = {
      item,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      from: item === 'note' ? d.noteSpot : d.photoSpots[item],
      moved: false,
    }
  }

  function onItemPointerMove(e: PointerEvent<HTMLElement>) {
    const move = moveRef.current
    if (!move || e.pointerId !== move.pointerId) return
    const dx = e.clientX - move.startX
    const dy = e.clientY - move.startY
    if (!move.moved && Math.hypot(dx, dy) <= MOVE_SLOP) return
    if (!move.moved) {
      move.moved = true
      setMovingItem(move.item)
    }
    const to = { x: move.from.x + dx, y: move.from.y + dy }
    setDraft((d) => {
      if (move.item === 'note') return { ...d, noteSpot: clampSpot(to, NOTE_SIZE, NOTE_TILT, board) }
      const photoSpots = [...d.photoSpots]
      photoSpots[move.item] = clampSpot(to, PHOTO_SIZE, PHOTO_TILTS[move.item], board)
      return { ...d, photoSpots }
    })
  }

  function onItemPointerUp(e: PointerEvent<HTMLElement>) {
    const move = moveRef.current
    if (!move || e.pointerId !== move.pointerId) return
    moveRef.current = null
    setMovingItem(null)
    if (move.item === 'note') noteWasMoved.current = move.moved
  }

  function setNote(text: string) {
    setDraft((d) => ({ ...d, note: text.replace(/\s*\n\s*/g, ' ').slice(0, NOTE_MAX_LENGTH) }))
  }

  const panelOpen = picking && !editingNote
  const style: CSSProperties | undefined = viewport
    ? { top: viewport.top, height: viewport.height, bottom: 'auto' }
    : undefined

  const noteCommon = { text: draft.note, colour: draft.noteColour, placeholder: NOTE_PLACEHOLDER }

  return (
    <div
      className={
        'scrapbook' + (picking ? ' scrapbook--picking' : ' scrapbook--finished') + (editingNote ? ' scrapbook--writing' : '')
      }
      style={style}
      role="dialog"
      aria-modal="true"
      aria-labelledby="scrapbook-title"
    >
      <div className="scrapbook__bar">
        <button type="button" className="scrapbook__close" aria-label="Close" onClick={onClose}>
          <img src={closeIcon} width="24" height="24" alt="" />
        </button>
        <h2 id="scrapbook-title" className="scrapbook__title">
          Add a memory
        </h2>
        <button type="button" className="scrapbook__save" disabled={!hasContent(draft)} onClick={() => onSave(draft)}>
          Save
        </button>
      </div>

      <div ref={boardRef} className="scrapbook__board">
        <p className="scrapbook__label">{title}</p>
        <div ref={stageRef} className="scrapbook__stage" inert={editingNote}>
          {(picking ? PICK_ORDER : FINISHED_ORDER).map((i) => {
            const photoId = draft.photos[i]
            if (picking) {
              const spot = PICK_SPOTS[i]
              if (photoId !== null) {
                return (
                  <PhotoCard
                    key={i}
                    photoId={photoId}
                    className={'scrapbook__item photo-card--board' + (droppedSpot === i ? ' photo-card--dropped' : '')}
                    style={
                      {
                        ...place(spot, PICK_SPOT_SIZE, spot.tilt),
                        '--drop-turn': `${GHOST_TILT - spot.tilt}deg`,
                      } as CSSProperties
                    }
                  />
                )
              }
              return (
                <div
                  key={i}
                  className={'scrapbook__item scrapbook__spot' + (ghost?.target === i ? ' scrapbook__spot--target' : '')}
                  style={place(spot, PICK_SPOT_SIZE, spot.tilt)}
                >
                  {/* Drawn as a mask so it can turn blue when a photo is over this spot. */}
                  <span className="scrapbook__add" style={{ '--icon': `url("${addIcon}")` } as CSSProperties} />
                  <span>Photo {i + 1}</span>
                </div>
              )
            }
            if (photoId === null) return null
            const at = clampSpot(draft.photoSpots[i], PHOTO_SIZE, PHOTO_TILTS[i], board)
            return (
              <div
                key={i}
                className={'scrapbook__item scrapbook__movable' + (movingItem === i ? ' scrapbook__movable--moving' : '')}
                style={place(at, PHOTO_SIZE, PHOTO_TILTS[i])}
                onPointerDown={(e) => onItemPointerDown(e, i)}
                onPointerMove={onItemPointerMove}
                onPointerUp={onItemPointerUp}
                onPointerCancel={onItemPointerUp}
              >
                <PhotoCard photoId={photoId} className="photo-card--board photo-card--fill" />
              </div>
            )
          })}
          {!editingNote &&
            (picking ? (
              <button
                type="button"
                className="scrapbook__item scrapbook__note-button"
                style={place(PICK_NOTE, PICK_NOTE_SIZE, PICK_NOTE.tilt)}
                aria-label={draft.note ? `Note: ${draft.note}` : 'Write a note'}
                onClick={() => setEditingNote(true)}
              >
                <StickyNote {...noteCommon} className="sticky-note--small" />
              </button>
            ) : (
              <div
                className={
                  'scrapbook__item scrapbook__movable' + (movingItem === 'note' ? ' scrapbook__movable--moving' : '')
                }
                style={place(clampSpot(draft.noteSpot, NOTE_SIZE, NOTE_TILT, board), NOTE_SIZE, NOTE_TILT)}
                role="button"
                tabIndex={0}
                aria-label={draft.note ? `Note: ${draft.note}` : 'Write a note'}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setEditingNote(true)
                }}
                // A tap (not a move) opens the note for writing.
                onClick={() => {
                  if (!noteWasMoved.current) setEditingNote(true)
                  noteWasMoved.current = false
                }}
                onPointerDown={(e) => onItemPointerDown(e, 'note')}
                onPointerMove={onItemPointerMove}
                onPointerUp={onItemPointerUp}
                onPointerCancel={onItemPointerUp}
              >
                <StickyNote {...noteCommon} className="sticky-note--board" />
              </div>
            ))}
        </div>
        {!picking && !editingNote && <p className="scrapbook__hint">Drag to move things around</p>}

        {editingNote && (
          <div
            className="scrapbook__note-editor"
            onClick={(e) => {
              if (e.target === e.currentTarget) setEditingNote(false)
            }}
          >
            <div
              className="scrapbook__note-area"
              onClick={(e) => {
                if (e.target === e.currentTarget) setEditingNote(false)
              }}
            >
              <div className="sticky-note sticky-note--editing" style={{ background: NOTE_COLOURS[draft.noteColour] }}>
                <span className="sticky-note__tape" />
                <textarea
                  className="sticky-note__input"
                  aria-label="Note"
                  placeholder={NOTE_PLACEHOLDER}
                  value={draft.note}
                  maxLength={NOTE_MAX_LENGTH}
                  enterKeyHint="done"
                  autoFocus
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      setEditingNote(false)
                    }
                  }}
                />
              </div>
            </div>
            <div className="note-colours" role="radiogroup" aria-label="Note colour">
              {NOTE_COLOUR_IDS.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={draft.noteColour === c}
                  aria-label={COLOUR_NAMES[c]}
                  className="note-colours__option"
                  // Keep the keyboard open: choosing a colour does not take focus from the note.
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => setDraft((d) => ({ ...d, noteColour: c }))}
                >
                  <span style={{ background: NOTE_COLOURS[c] }} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {!picking && !editingNote && (
        <div className="scrapbook__footer">
          <div className="scrapbook__actions">
            <button type="button" className="details__action scrapbook__action" onClick={() => setPicking(true)}>
              <img src={changePhotosIcon} width="18" height="18" alt="" />
              Change photos
            </button>
            <button type="button" className="details__action scrapbook__action" onClick={() => setEditingNote(true)}>
              <img src={editNoteIcon} width="18" height="18" alt="" />
              Edit note
            </button>
          </div>
          <p className="scrapbook__private">Only you can see your memories.</p>
        </div>
      )}

      <div
        ref={panelRef}
        className={'photo-panel' + (panelOpen ? ' photo-panel--open' : '')}
        inert={!panelOpen}
        aria-hidden={!panelOpen}
      >
        <button
          type="button"
          className="photo-panel__handle"
          aria-label="Close photos"
          onClick={() => setPicking(false)}
        />
        <div className="photo-panel__head">
          <div>
            <h3 className="photo-panel__title">Your photos</h3>
            <p className="photo-panel__hint">Drag a photo to a spot, or tap it</p>
          </div>
          <p className="photo-panel__count" aria-live="polite">
            {used.length} of {MAX_PHOTOS}
          </p>
        </div>
        <ul className="photo-panel__grid" onContextMenu={(e) => e.preventDefault()}>
          {PHOTOS.map((p) => {
            const isUsed = used.includes(p.id)
            return (
              <li key={p.id}>
                <button
                  type="button"
                  className={'photo-panel__photo' + (isUsed ? ' photo-panel__photo--used' : '')}
                  aria-pressed={isUsed}
                  aria-label={p.name}
                  aria-disabled={!isUsed && full}
                  onPointerDown={(e) => onPhotoPointerDown(e, p.id)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    e.preventDefault()
                    if (isUsed) removePhoto(p.id)
                    else addPhoto(p.id)
                  }}
                >
                  <img src={photoUrl(p.id)} alt="" draggable={false} />
                  {isUsed && (
                    <span className="photo-panel__tick">
                      <img src={tickIcon} width="16" height="16" alt="" />
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {ghost && (
        <div
          className={'drag-photo' + (ghost.returnTo ? ' drag-photo--returning' : '')}
          style={
            ghost.returnTo
              ? {
                  left: ghost.returnTo.left,
                  top: ghost.returnTo.top,
                  width: ghost.returnTo.width,
                  height: ghost.returnTo.height,
                  transform: 'none',
                }
              : {
                  left: ghost.x - ghost.fx * GHOST_SIZE.w,
                  top: ghost.y - ghost.fy * GHOST_SIZE.h,
                  width: GHOST_SIZE.w,
                  height: GHOST_SIZE.h,
                  transform: `rotate(${GHOST_TILT}deg)`,
                  transformOrigin: `${ghost.fx * 100}% ${ghost.fy * 100}%`,
                }
          }
          aria-hidden="true"
        >
          <PhotoCard photoId={ghost.photoId} className="photo-card--fill photo-card--lifted" />
        </div>
      )}
    </div>
  )
}
