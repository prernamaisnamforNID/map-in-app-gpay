// The main map: one ring per neighbourhood when zoomed out, one pin per shop when zoomed in.
import {
  AttributionControl,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { PaddingOptions } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from 'react'
import { createPortal } from 'react-dom'
import type { Payment, Selection, Shop } from '../types'
import type { Memory } from '../utils/memories'
import { totalsByNeighbourhood, totalsByShop } from '../utils/totals'
import AreaRing from './AreaRing'
import CategoryLegend from './CategoryLegend'
import { PinMemory } from './MemoryPreview'
import ShopPin from './ShopPin'

// MapLibre looks for its worker next to its own file, which Vite moves when bundling.
// Point it at the worker file Vite serves instead.
setWorkerUrl(maplibreWorkerUrl)

// Zoom level where rings switch to pins (about when one neighbourhood fills the screen).
const RING_TO_PIN_ZOOM = 13.5
// Zoom used when a payment's details move the map to its shop.
const SHOP_FOCUS_ZOOM = 15
// Room kept below the top bar for the pin and its name, so the pin sits just above the sheet.
const PIN_ROOM = 72
// A pin with memory photos above it is much taller, so it needs more room to clear the top bar.
const MEMORY_PIN_ROOM = 100
// How long rings and pins take to fade when the zoom crosses the switch point.
const SWITCH_FADE_MS = 180

// Room kept on the right for the shop's name beside its pin, so the pin sits left of centre.
const NAME_ROOM = 80

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron'

// Ring diameters in pixels. Ring area grows with the total, between these sizes.
const RING_MIN_SIZE = 52
const RING_MAX_SIZE = 72

// Where the map is looking, so it can go back there later.
export interface Camera {
  center: [number, number]
  zoom: number
  padding: PaddingOptions
}

// What App can ask of the map.
export interface MapApi {
  getCamera: () => Camera
  restoreCamera: (camera: Camera) => void
  // Moves the map so the shop's pin shows between the top bar and a sheet this tall.
  // onArrive runs once the map has stopped moving.
  focusShop: (shopId: string, sheetHeight: number, onArrive?: () => void) => void
}

// A just-saved memory above a pin: hidden while the map moves there, then its photos rise.
export interface MemoryReveal {
  shopId: string
  rising: boolean
}

interface Props {
  apiRef: Ref<MapApi>
  shops: Shop[]
  payments: Payment[] // only the payments that match search and filters
  topInset: number // pixels covered by the search bar and chips
  bottomInset: number // pixels covered by the collapsed list
  selection: Selection
  selectedArea: string | null // the ring that is selected (the neighbourhood the list shows)
  legendAllowed: boolean // false while the list is pulled up
  pinMemories: Map<string, Memory> // shop id: the memory shown above its pin
  memoryReveal: MemoryReveal | null
  onSelectArea: (name: string) => void
  onSelectShop: (id: string) => void
  onClearSelection: () => void
}

// Places any React content on the map at one point. MapLibre positions the outer
// element, so all styling and transforms belong on the content inside it.
function MapMarker(props: {
  map: MapLibreMap
  lng: number
  lat: number
  front: boolean
  fade?: 'in' | 'out' | null // rings or pins fading in or out as the zoom crosses the switch point
  children: ReactNode
}) {
  const { map, lng, lat, front, fade, children } = props
  const [element] = useState(() => {
    const el = document.createElement('div')
    el.className = 'map-marker'
    return el
  })
  const markerRef = useRef<Marker | null>(null)
  useEffect(() => {
    const marker = new Marker({ element, anchor: 'center' }).setLngLat([lng, lat]).addTo(map)
    markerRef.current = marker
    return () => {
      markerRef.current = null
      marker.remove()
    }
  }, [map, element, lng, lat])
  // Selected markers sit above the others. z-index does not affect MapLibre's positioning.
  useEffect(() => {
    const el = markerRef.current?.getElement()
    if (el) el.style.zIndex = front ? '1' : ''
  }, [front, map, lng, lat])
  // Fades go on an inner wrapper: MapLibre moves the outer element, so it gets no animation.
  return createPortal(
    <span className={'marker-fade' + (fade ? ` marker-fade--${fade}` : '')}>{children}</span>,
    element,
  )
}

export default function MapView(props: Props) {
  const { shops, payments, topInset, bottomInset, selection, selectedArea, pinMemories, memoryReveal } = props
  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapLibreMap | null>(null)
  const [showPins, setShowPins] = useState(false)
  // Right after the zoom crosses the switch point, the set going away stays briefly to fade out.
  const [fading, setFading] = useState<'rings' | 'pins' | null>(null)
  const shownPins = useRef(showPins)
  useEffect(() => {
    if (shownPins.current === showPins) return
    shownPins.current = showPins
    setFading(showPins ? 'rings' : 'pins')
    const timer = window.setTimeout(() => setFading(null), SWITCH_FADE_MS)
    return () => window.clearTimeout(timer)
  }, [showPins])

  // The map is created once; keep the latest "clear" handler in a ref for its click listener.
  const onClearRef = useRef(props.onClearSelection)
  useEffect(() => {
    onClearRef.current = props.onClearSelection
  })

  // Start with every neighbourhood in view, inside the space left by the top bar and list.
  const startBounds = useMemo(() => {
    const bounds = new LngLatBounds()
    for (const s of shops) bounds.extend([s.lng, s.lat])
    return bounds
  }, [shops])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const m = new MapLibreMap({
      container,
      style: MAP_STYLE,
      bounds: startBounds,
      fitBoundsOptions: {
        padding: { top: topInset + 48, bottom: bottomInset + 48, left: 48, right: 48 },
      },
      attributionControl: false,
    })
    m.addControl(new AttributionControl({ compact: false }), 'bottom-right')
    // One finger moves, pinch zooms. Rotating and tilting are off.
    m.dragRotate.disable()
    m.touchZoomRotate.disableRotation()
    m.touchPitch.disable()
    m.keyboard.disableRotation()

    const updateMode = () => setShowPins(m.getZoom() >= RING_TO_PIN_ZOOM)
    m.on('zoom', updateMode)
    updateMode()

    // Tapping an empty part of the map clears the selection. Taps on rings and pins
    // also reach the map, so those are ignored here.
    m.on('click', (e) => {
      const target = e.originalEvent.target
      if (target instanceof Element && target.closest('.map-marker')) return
      onClearRef.current()
    })

    setMap(m)
    return () => {
      setMap(null)
      m.remove()
    }
  }, [startBounds, topInset, bottomInset])

  useImperativeHandle(
    props.apiRef,
    () => ({
      getCamera() {
        if (!map) return { center: [0, 0], zoom: 0, padding: { top: 0, bottom: 0, left: 0, right: 0 } }
        const c = map.getCenter()
        return { center: [c.lng, c.lat], zoom: map.getZoom(), padding: map.getPadding() }
      },
      restoreCamera(camera) {
        map?.easeTo({ ...camera, duration: 800 })
      },
      focusShop(shopId, sheetHeight, onArrive) {
        const shop = shops.find((s) => s.id === shopId)
        if (!map || !shop) return
        if (onArrive) map.once('moveend', onArrive)
        map.easeTo({
          center: [shop.lng, shop.lat],
          zoom: Math.max(map.getZoom(), SHOP_FOCUS_ZOOM),
          padding: {
            top: topInset + (pinMemories.has(shopId) ? MEMORY_PIN_ROOM : PIN_ROOM),
            bottom: sheetHeight,
            left: 0,
            right: NAME_ROOM,
          },
          duration: 800,
        })
      },
    }),
    [map, shops, topInset, pinMemories],
  )

  const shopTotals = useMemo(() => totalsByShop(payments), [payments])
  const areaTotals = useMemo(() => totalsByNeighbourhood(shops, payments), [shops, payments])

  // Each ring sits at the average position of its neighbourhood's shops.
  const rings = useMemo(() => {
    const maxTotal = Math.max(0, ...[...areaTotals.values()].map((a) => a.total))
    return [...areaTotals.values()]
      .filter((a) => a.total > 0)
      .map((a) => {
        const areaShops = shops.filter((s) => s.neighbourhood === a.name)
        const lng = areaShops.reduce((sum, s) => sum + s.lng, 0) / areaShops.length
        const lat = areaShops.reduce((sum, s) => sum + s.lat, 0) / areaShops.length
        const size = Math.min(
          RING_MAX_SIZE,
          Math.max(RING_MIN_SIZE, RING_MAX_SIZE * Math.sqrt(a.total / maxTotal)),
        )
        return { ...a, lng, lat, size }
      })
  }, [areaTotals, shops])

  const pins = useMemo(
    () => shops.filter((s) => (shopTotals.get(s.id) ?? 0) > 0),
    [shops, shopTotals],
  )

  const selectedShop = selection?.kind === 'shop' ? selection.id : null

  return (
    <div className="map">
      <div ref={containerRef} className="map__canvas" />
      {/* The legend explains the ring colours, so it shows only while rings show. */}
      {props.legendAllowed && !showPins && <CategoryLegend />}
      {map &&
        (!showPins || fading === 'rings') &&
        rings.map((r) => (
          <MapMarker
            key={r.name}
            map={map}
            lng={r.lng}
            lat={r.lat}
            front={r.name === selectedArea}
            fade={fading === 'rings' ? 'out' : fading === 'pins' ? 'in' : null}
          >
            <AreaRing
              name={r.name}
              total={r.total}
              byCategory={r.byCategory}
              size={r.size}
              selected={r.name === selectedArea}
              onSelect={() => props.onSelectArea(r.name)}
            />
          </MapMarker>
        ))}
      {map &&
        (showPins || fading === 'pins') &&
        pins.map((s) => (
          <MapMarker
            key={s.id}
            map={map}
            lng={s.lng}
            lat={s.lat}
            front={s.id === selectedShop}
            fade={fading === 'pins' ? 'out' : fading === 'rings' ? 'in' : null}
          >
            {pinMemories.has(s.id) && (
              <PinMemory
                memory={pinMemories.get(s.id)!}
                selected={s.id === selectedShop}
                reveal={memoryReveal?.shopId === s.id ? (memoryReveal.rising ? 'rising' : 'waiting') : null}
                onSelect={() => props.onSelectShop(s.id)}
              />
            )}
            <ShopPin
              name={s.name}
              category={s.category}
              total={shopTotals.get(s.id) ?? 0}
              selected={s.id === selectedShop}
              onSelect={() => props.onSelectShop(s.id)}
            />
          </MapMarker>
        ))}
    </div>
  )
}
