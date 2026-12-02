import { useEffect, useMemo, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { BuoyTelemetry } from '../telemetry/types'
import { MUSCAT_BOUNDS } from './coordinates'

export type TileStatus = 'loading' | 'ok' | 'partial' | 'failed'

export type ViewRequest =
  | { kind: 'point'; lat: number; lng: number; zoom: number; key: number; offsetX?: number }
  | { kind: 'overview'; key: number }

export interface MapApi {
  zoomIn: () => void
  zoomOut: () => void
}

interface MapViewProps {
  buoys: BuoyTelemetry[]
  selectedId: string | null
  customPoint: { lat: number; lng: number } | null
  customSelected: boolean
  viewRequest: ViewRequest | null
  reducedMotion: boolean
  retryKey: number
  onSelectBuoy: (id: string) => void
  onSelectCustom: () => void
  onTileStatus: (status: TileStatus) => void
  onCursor: (pos: { lat: number; lng: number } | null) => void
  onReady: (api: MapApi) => void
}

const FIT: L.FitBoundsOptions = { padding: [36, 36] }

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

function pinIcon(label: string, selected: boolean, custom = false) {
  return L.divIcon({
    className: 'buoy-marker',
    html: `<div class="track-pin${selected ? ' is-selected' : ''}${custom ? ' is-custom' : ''}"><span class="dot"></span><span class="tag">${escapeHtml(label)}</span></div>`,
    iconSize: [48, 48],
    iconAnchor: [24, 24],
  })
}

function ViewController({ request, reducedMotion }: { request: ViewRequest | null; reducedMotion: boolean }) {
  const map = useMap()
  useEffect(() => {
    if (!request) return
    if (request.kind === 'overview') {
      if (reducedMotion) map.fitBounds(MUSCAT_BOUNDS, { ...FIT, animate: false })
      else map.flyToBounds(MUSCAT_BOUNDS, { ...FIT, duration: 0.9 })
      return
    }
    let target = L.latLng(request.lat, request.lng)
    if (request.offsetX) {
      // keep the point clear of the floating telemetry card on wide screens
      const p = map.project(target, request.zoom).add([request.offsetX, 0])
      target = map.unproject(p, request.zoom)
    }
    if (reducedMotion) map.setView(target, request.zoom, { animate: false })
    else map.flyTo(target, request.zoom, { duration: 0.9 })
  }, [request, reducedMotion, map])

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

/** Scroll-wheel zoom only after the map is clicked or focused, so page scrolling is never trapped. */
function Interaction({ onCursor, onReady }: { onCursor: MapViewProps['onCursor']; onReady: MapViewProps['onReady'] }) {
  const map = useMapEvents({
    click: () => map.scrollWheelZoom.enable(),
    mouseout: () => {
      map.scrollWheelZoom.disable()
      onCursor(null)
    },
    mousemove: (e) => onCursor({ lat: e.latlng.lat, lng: e.latlng.lng }),
  })
  useEffect(() => {
    onReady({ zoomIn: () => map.zoomIn(), zoomOut: () => map.zoomOut() })
    const el = map.getContainer()
    const on = () => map.scrollWheelZoom.enable()
    const off = () => map.scrollWheelZoom.disable()
    el.addEventListener('focus', on)
    el.addEventListener('blur', off)
    const scale = L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 120 }).addTo(map)
    return () => {
      el.removeEventListener('focus', on)
      el.removeEventListener('blur', off)
      scale.remove()
    }
  }, [map, onReady])
  return null
}

export default function MapView(props: MapViewProps) {
  const { buoys, selectedId, customPoint, customSelected, viewRequest, reducedMotion, retryKey, onTileStatus } = props
  const counts = useRef({ ok: 0, err: 0 })

  useEffect(() => {
    counts.current = { ok: 0, err: 0 }
    onTileStatus('loading')
  }, [retryKey, onTileStatus])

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
        onTileStatus(counts.current.err > 0 ? 'partial' : 'ok')
      },
      tileerror: () => {
        counts.current.err += 1
        if (counts.current.ok === 0 && counts.current.err >= 3) onTileStatus('failed')
        else if (counts.current.ok > 0) onTileStatus('partial')
      },
    }),
    [onTileStatus],
  )

  return (
    <MapContainer
      bounds={MUSCAT_BOUNDS}
      boundsOptions={FIT}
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
        className="chart-tiles"
        referrerPolicy="strict-origin-when-cross-origin"
        eventHandlers={tileEvents}
      />
      <ViewController request={viewRequest} reducedMotion={reducedMotion} />
      <Interaction onCursor={props.onCursor} onReady={props.onReady} />

      {buoys.map((b) => {
        const sel = b.deviceId === selectedId
        return (
          <Marker
            key={b.deviceId}
            position={[b.lat, b.lng]}
            icon={pinIcon(b.label, sel)}
            title={`${b.label}${b.isDemo ? ' (demo position)' : ''}`}
            alt={`${b.label} marker`}
            zIndexOffset={sel ? 1000 : 0}
            keyboard
            eventHandlers={{ click: () => props.onSelectBuoy(b.deviceId) }}
          />
        )
      })}
      {customPoint && (
        <Marker
          key="custom"
          position={[customPoint.lat, customPoint.lng]}
          icon={pinIcon('Your point', customSelected, true)}
          title="Your coordinates"
          alt="Marker at the coordinates you entered"
          zIndexOffset={customSelected ? 1100 : 500}
          keyboard
          eventHandlers={{ click: props.onSelectCustom }}
        />
      )}
    </MapContainer>
  )
}
