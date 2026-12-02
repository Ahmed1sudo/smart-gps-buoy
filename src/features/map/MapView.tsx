import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import { MUSCAT_BOUNDS, type SampleBuoy } from './sampleBuoys'

export type TileStatus = 'loading' | 'ok' | 'failed'

export type ViewRequest =
  | {
      kind: 'point'
      lat: number
      lng: number
      zoom: number
      /** Changes every time a new view is requested, even to the same place. */
      key: number
    }
  | { kind: 'overview'; key: number }

const FIT_OPTIONS: L.FitBoundsOptions = { padding: [28, 28] }

interface MapViewProps {
  buoys: SampleBuoy[]
  selectedId: string | null
  customPoint: { lat: number; lng: number } | null
  customSelected: boolean
  viewRequest: ViewRequest | null
  reducedMotion: boolean
  retryKey: number
  onSelectBuoy: (id: string) => void
  onSelectCustom: () => void
  onTileStatus: (status: TileStatus) => void
}

const BUOY_SVG = `<svg viewBox="0 0 34 46" aria-hidden="true"><rect x="14.5" y="1" width="5" height="5" rx="1.8" fill="#f2f5f4" stroke="#04202f" stroke-width=".8"/><path d="M5.5 14 Q17 3 28.5 14Z" fill="#a8dbe2" stroke="#04202f" stroke-width=".8"/><rect x="6" y="13" width="22" height="2.4" rx="1" fill="#1a2a36"/><path d="M3.5 15.4 H30.5 Q33 24 28 31 Q23 36.5 17 36.5 Q11 36.5 6 31 Q1 24 3.5 15.4Z" fill="#f5c400" stroke="#04202f" stroke-width="1.4"/><rect x="4" y="19.4" width="26" height="2.6" fill="#0f7f7b"/><rect x="16" y="36" width="2" height="4" fill="#c9ced3"/><circle cx="17" cy="42" r="2.8" fill="none" stroke="#04202f" stroke-width="1.8"/></svg>`

const PIN_SVG = `<svg viewBox="0 0 30 42" aria-hidden="true"><path d="M15 41 C15 41 2 25 2 15 A13 13 0 0 1 28 15 C28 25 15 41 15 41Z" fill="#7fd1c7" stroke="#04202f" stroke-width="2"/><circle cx="15" cy="15" r="5" fill="#04202f"/></svg>`

function buoyIcon(label: string, selected: boolean) {
  return L.divIcon({
    className: 'buoy-marker',
    html: `<div class="buoy-pin${selected ? ' is-selected' : ''}">${BUOY_SVG}<span class="pin-label">${label}</span></div>`,
    iconSize: [44, 56],
    iconAnchor: [22, 48],
  })
}

function customIcon(selected: boolean) {
  return L.divIcon({
    className: 'buoy-marker',
    html: `<div class="buoy-pin custom-pin${selected ? ' is-selected' : ''}">${PIN_SVG}<span class="pin-label">Your point</span></div>`,
    iconSize: [44, 56],
    iconAnchor: [22, 46],
  })
}

/** Moves the map whenever the dashboard asks for a new view. */
function ViewController({ request, reducedMotion }: { request: ViewRequest | null; reducedMotion: boolean }) {
  const map = useMap()
  useEffect(() => {
    if (!request) return
    if (request.kind === 'overview') {
      if (reducedMotion) map.fitBounds(MUSCAT_BOUNDS, { ...FIT_OPTIONS, animate: false })
      else map.flyToBounds(MUSCAT_BOUNDS, { ...FIT_OPTIONS, duration: 0.9 })
      return
    }
    const target = L.latLng(request.lat, request.lng)
    if (reducedMotion) map.setView(target, request.zoom, { animate: false })
    else map.flyTo(target, request.zoom, { duration: 0.9 })
  }, [request, reducedMotion, map])

  // Make sure Leaflet measures its container after layout settles
  useEffect(() => {
    const id = window.setTimeout(() => map.invalidateSize(), 60)
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(map.getContainer())
    return () => {
      window.clearTimeout(id)
      ro.disconnect()
    }
  }, [map])
  return null
}

/**
 * Scroll-wheel zoom is off until the map is clicked or focused, so that
 * scrolling the page never gets trapped by the map.
 */
function WheelGate() {
  const map = useMapEvents({
    click: () => map.scrollWheelZoom.enable(),
    mouseout: () => map.scrollWheelZoom.disable(),
  })
  useEffect(() => {
    const el = map.getContainer()
    const on = () => map.scrollWheelZoom.enable()
    const off = () => map.scrollWheelZoom.disable()
    el.addEventListener('focus', on)
    el.addEventListener('blur', off)
    return () => {
      el.removeEventListener('focus', on)
      el.removeEventListener('blur', off)
    }
  }, [map])
  return null
}

export default function MapView({
  buoys,
  selectedId,
  customPoint,
  customSelected,
  viewRequest,
  reducedMotion,
  retryKey,
  onSelectBuoy,
  onSelectCustom,
  onTileStatus,
}: MapViewProps) {
  const counts = useRef({ ok: 0, err: 0 })

  // Reset counters on retry
  useEffect(() => {
    counts.current = { ok: 0, err: 0 }
    onTileStatus('loading')
  }, [retryKey, onTileStatus])

  // Browsers report going offline; treat that as a tile failure straight away
  useEffect(() => {
    const off = () => onTileStatus('failed')
    window.addEventListener('offline', off)
    if (!navigator.onLine) off()
    return () => window.removeEventListener('offline', off)
  }, [onTileStatus])

  const tileEvents = useMemo<L.LeafletEventHandlerFnMap>(
    () => ({
      tileload: () => {
        counts.current.ok += 1
        if (counts.current.ok === 1) onTileStatus('ok')
      },
      tileerror: () => {
        counts.current.err += 1
        if (counts.current.ok === 0 && counts.current.err >= 3) onTileStatus('failed')
      },
    }),
    [onTileStatus],
  )

  return (
    <MapContainer
      bounds={MUSCAT_BOUNDS}
      boundsOptions={FIT_OPTIONS}
      minZoom={3}
      maxZoom={18}
      zoomControl={false}
      scrollWheelZoom={false}
      worldCopyJump
      className="h-full w-full"
      attributionControl
      keyboard
    >
      <TileLayer
        key={retryKey}
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
        eventHandlers={tileEvents}
      />
      <ZoomControl position="bottomright" zoomInTitle="Zoom in" zoomOutTitle="Zoom out" />
      <ViewController request={viewRequest} reducedMotion={reducedMotion} />
      <WheelGate />

      {buoys.map((b) => {
        const isSel = b.id === selectedId
        return (
          <Marker
            key={b.id}
            position={[b.lat, b.lng]}
            icon={buoyIcon(b.label, isSel)}
            title={`${b.label} (sample position)`}
            alt={`${b.label} sample marker`}
            zIndexOffset={isSel ? 1000 : 0}
            keyboard
            eventHandlers={{ click: () => onSelectBuoy(b.id) }}
          />
        )
      })}
      {customPoint && (
        <Marker
          key="custom"
          position={[customPoint.lat, customPoint.lng]}
          icon={customIcon(customSelected)}
          title="Your coordinates"
          alt="Marker at the coordinates you entered"
          zIndexOffset={customSelected ? 1100 : 500}
          keyboard
          eventHandlers={{ click: onSelectCustom }}
        />
      )}
    </MapContainer>
  )
}
