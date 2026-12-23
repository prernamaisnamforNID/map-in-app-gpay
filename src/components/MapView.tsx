// The main map: one ring per neighbourhood when zoomed out, one pin per shop when zoomed in.
import {
  AttributionControl,
  LngLatBounds,
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
} from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Payment, Shop } from '../types'
import { totalsByNeighbourhood, totalsByShop } from '../utils/totals'
import AreaRing from './AreaRing'
import ShopPin from './ShopPin'

// MapLibre looks for its worker next to its own file, which Vite moves when bundling.
// Point it at the worker file Vite serves instead.
setWorkerUrl(maplibreWorkerUrl)

// Zoom level where rings switch to pins (about when one neighbourhood fills the screen).
const RING_TO_PIN_ZOOM = 13.5

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/positron'

// Ring diameters in pixels. Ring area grows with the total, between these sizes.
const RING_MIN_SIZE = 52
const RING_MAX_SIZE = 72

interface Props {
  shops: Shop[]
  payments: Payment[]
  topInset: number // pixels covered by the search bar and chips
  bottomInset: number // pixels covered by the collapsed list
}

// Places any React content on the map at one point. MapLibre positions the outer
// element, so all styling and transforms belong on the content inside it.
function MapMarker({ map, lng, lat, children }: { map: MapLibreMap; lng: number; lat: number; children: ReactNode }) {
  const [element] = useState(() => {
    const el = document.createElement('div')
    el.className = 'map-marker'
    return el
  })
  useEffect(() => {
    const marker = new Marker({ element, anchor: 'center' }).setLngLat([lng, lat]).addTo(map)
    return () => {
      marker.remove()
    }
  }, [map, element, lng, lat])
  return createPortal(children, element)
}

export default function MapView({ shops, payments, topInset, bottomInset }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapLibreMap | null>(null)
  const [showPins, setShowPins] = useState(false)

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
    setMap(m)
    return () => {
      setMap(null)
      m.remove()
    }
  }, [startBounds, topInset, bottomInset])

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

  return (
    <div className="map">
      <div ref={containerRef} className="map__canvas" />
      {map &&
        !showPins &&
        rings.map((r) => (
          <MapMarker key={r.name} map={map} lng={r.lng} lat={r.lat}>
            <AreaRing total={r.total} byCategory={r.byCategory} size={r.size} />
          </MapMarker>
        ))}
      {map &&
        showPins &&
        pins.map((s) => (
          <MapMarker key={s.id} map={map} lng={s.lng} lat={s.lat}>
            <ShopPin category={s.category} total={shopTotals.get(s.id) ?? 0} />
          </MapMarker>
        ))}
    </div>
  )
}
