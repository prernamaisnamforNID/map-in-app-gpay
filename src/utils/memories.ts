// Payment memories: up to three photos and one sticky note on a payment.
// They are kept in the browser (localStorage). If storage is blocked, they last until a refresh.

export type NoteColour = 'yellow' | 'green' | 'blue' | 'pink'

export const NOTE_COLOURS: Record<NoteColour, string> = {
  yellow: '#fde293',
  green: '#ceead6',
  blue: '#d2e3fc',
  pink: '#fad2cf',
}
export const NOTE_COLOUR_IDS: NoteColour[] = ['yellow', 'green', 'blue', 'pink']
export const NOTE_MAX_LENGTH = 60
export const MAX_PHOTOS = 3

// The sample photos in public/memories, in the order the "Your photos" panel shows them.
// Names are for screen readers only.
export const PHOTOS: { id: number; name: string }[] = [
  { id: 1, name: 'Cake' },
  { id: 2, name: 'Sunset' },
  { id: 3, name: 'Coffee' },
  { id: 4, name: 'Dog' },
  { id: 5, name: 'Street' },
  { id: 6, name: 'Receipt' },
  { id: 7, name: 'Plant' },
  { id: 8, name: 'Bowl' },
  { id: 9, name: 'Balloons' },
]

// Through Vite's base path, so the photos also load on GitHub Pages.
export function photoUrl(id: number): string {
  return `${import.meta.env.BASE_URL}memories/photo-${id}.jpg`
}

export function photoName(id: number): string {
  return PHOTOS.find((p) => p.id === id)?.name ?? 'Photo'
}

// Where a photo or the note sits on the finished board: its centre in board pixels.
export interface Spot {
  x: number
  y: number
}

export interface Memory {
  paymentId: string
  // Photo in each of the three spots (Photo 1, 2, 3), or null when the spot is empty.
  photos: (number | null)[]
  note: string
  noteColour: NoteColour
  // Finished layout: one position per spot, and one for the note.
  photoSpots: Spot[]
  noteSpot: Spot
}

// Finished layout from Figma screen 46, on a 390px wide board.
export const DEFAULT_PHOTO_SPOTS: Spot[] = [
  { x: 112, y: 217 },
  { x: 202, y: 150 },
  { x: 313, y: 190 },
]
export const DEFAULT_NOTE_SPOT: Spot = { x: 214, y: 366 }

export function emptyMemory(paymentId: string): Memory {
  return {
    paymentId,
    photos: [null, null, null],
    note: '',
    noteColour: 'yellow',
    photoSpots: DEFAULT_PHOTO_SPOTS.map((s) => ({ ...s })),
    noteSpot: { ...DEFAULT_NOTE_SPOT },
  }
}

export function hasContent(memory: Memory): boolean {
  return memory.photos.some((p) => p !== null) || memory.note.trim() !== ''
}

const STORAGE_KEY = 'payment-memories'

export function loadMemories(): Record<string, Memory> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, Memory>) : {}
  } catch {
    return {}
  }
}

export function storeMemories(memories: Record<string, Memory>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(memories))
  } catch {
    // Storage is blocked or full: the memories stay in the app until the page is refreshed.
  }
}
