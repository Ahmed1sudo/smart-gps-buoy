import { lazy, Suspense, useCallback, useId, useMemo, useRef, useState, type FormEvent } from 'react'
import ErrorBoundary from '../../components/common/ErrorBoundary'
import Icon from '../../components/icons/Icon'
import { useClipboard } from '../../hooks/useClipboard'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { BuoyTelemetry, ConnectionStatus, FixStatus } from '../telemetry/types'
import { useTelemetry } from '../telemetry/useTelemetry'
import { formatDecimal, formatDms, formatHemisphere, formatPair, googleMapsUrl, validateCoordinate } from './coordinates'
import type { MapApi, TileStatus, ViewRequest } from './MapView'

const MapView = lazy(() => import('./MapView'))

type Selection = { kind: 'buoy'; id: string } | { kind: 'custom' } | null

const DEMO_NOTICE = 'Demo data — no live device connected'

const CONNECTION_LABEL: Record<ConnectionStatus, string> = {
  online: 'Online',
  stale: 'Last report is old',
  offline: 'Offline',
  'no-device': 'No live device',
}
const FIX_LABEL: Record<FixStatus, string> = { 'no-fix': 'No fix', '2d': '2D fix', '3d': '3D fix' }

function formatTime(iso: string | null) {
  if (!iso) return '—'
  const d = new Date(iso)
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Muscat',
  }).format(d) + ' GST'
}

/* --------------------------------------------------------------------- */
/* Small building blocks                                                  */
/* --------------------------------------------------------------------- */

function DemoNotice({ className = '' }: { className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2 rounded-lg bg-buoy px-3 py-2 text-[0.82rem] font-semibold text-ink shadow-lg ${className}`}>
      <Icon name="info" size={16} className="shrink-0" />
      {DEMO_NOTICE}
    </p>
  )
}

const TILE_STATE: Record<TileStatus, { text: string; dot: string }> = {
  loading: { text: 'Loading basemap…', dot: 'bg-fog' },
  ok: { text: 'Basemap online', dot: 'bg-ok' },
  partial: { text: 'Some map tiles failed', dot: 'bg-warn' },
  failed: { text: 'Basemap unavailable', dot: 'bg-alert' },
}

function SampleTag() {
  return <span className="ml-1.5 rounded bg-buoy/15 px-1.5 py-0.5 align-middle text-[0.68rem] font-semibold text-buoy">Sample</span>
}

function Metric({ label, children, icon }: { label: string; children: React.ReactNode; icon: Parameters<typeof Icon>[0]['name'] }) {
  return (
    <div className="rounded-xl bg-white/[0.04] p-3">
      <dt className="t-label flex items-center gap-1.5 text-fog">
        <Icon name={icon} size={14} />
        {label}
      </dt>
      <dd className="mt-1 text-[0.92rem] text-paper">{children}</dd>
    </div>
  )
}

/* --------------------------------------------------------------------- */
/* Telemetry card                                                         */
/* --------------------------------------------------------------------- */
function TelemetryCard({
  buoy,
  custom,
  onCenter,
}: {
  buoy: BuoyTelemetry | null
  custom: { lat: number; lng: number } | null
  onCenter: () => void
}) {
  const { state: copyState, copy } = useClipboard()
  const pos = buoy ?? custom
  if (!pos) {
    return (
      <div className="panel p-5" aria-live="polite">
        <p className="t-label text-fog">Telemetry</p>
        <h2 className="t-h3 mt-1 text-paper">No buoy selected</h2>
        <p className="t-small mt-2 text-mist">Choose a buoy from the fleet list, tap a marker, or enter coordinates.</p>
      </div>
    )
  }
  return (
    <div className="panel p-4 sm:p-5" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="t-mono t-small text-fog">{buoy ? buoy.deviceId : 'Manual entry'}</p>
          <h2 className="t-h3 text-paper">{buoy ? buoy.label : 'Your coordinates'}</h2>
        </div>
        {buoy?.isDemo && <span className="badge badge-demo shrink-0">Demo data</span>}
      </div>

      <div className="mt-4 rounded-xl bg-navy-950/70 p-3.5">
        <p className="t-label text-fog">Last known position</p>
        <dl className="t-mono mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[0.95rem]">
          <dt className="text-fog">Lat</dt>
          <dd className="select-all text-paper">
            {formatDecimal(pos.lat)} <span className="text-fog">({formatHemisphere(pos.lat, 'latitude')})</span>
          </dd>
          <dt className="text-fog">Lon</dt>
          <dd className="select-all text-paper">
            {formatDecimal(pos.lng)} <span className="text-fog">({formatHemisphere(pos.lng, 'longitude')})</span>
          </dd>
        </dl>
        <p className="t-mono mt-2 text-[0.78rem] text-fog">
          {formatDms(pos.lat, 'latitude')} · {formatDms(pos.lng, 'longitude')}
        </p>
      </div>

      {buoy && (
        <dl className="mt-3 grid grid-cols-2 gap-2">
          <Metric label="Last update" icon="clock">
            {formatTime(buoy.lastUpdate)}
            {buoy.isDemo && <SampleTag />}
          </Metric>
          <Metric label="Connection" icon="signal">
            <span className="inline-flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${buoy.connection === 'online' ? 'bg-ok' : buoy.connection === 'stale' ? 'bg-warn' : 'bg-fog'}`} aria-hidden="true" />
              {CONNECTION_LABEL[buoy.connection]}
            </span>
          </Metric>
          <Metric label="Battery" icon="battery">
            {buoy.batteryPercent === null ? '—' : `${buoy.batteryPercent}%`}
            {buoy.isDemo && <SampleTag />}
            {buoy.batteryPercent !== null && (
              <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                <span className="block h-full rounded-full bg-ocean-200" style={{ width: `${buoy.batteryPercent}%` }} />
              </span>
            )}
          </Metric>
          <Metric label="GPS fix" icon="gps-fix">
            {buoy.fix ? FIX_LABEL[buoy.fix] : '—'}
            {buoy.isDemo && <SampleTag />}
          </Metric>
        </dl>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => copy(formatPair(pos.lat, pos.lng))}>
          <Icon name={copyState === 'copied' ? 'check' : 'copy'} size={16} />
          {copyState === 'copied' ? 'Coordinates copied' : 'Copy coordinates'}
        </button>
        <a className="btn btn-secondary btn-sm" href={googleMapsUrl(pos.lat, pos.lng)} target="_blank" rel="noopener noreferrer">
          <Icon name="external" size={16} />
          Open in Google Maps
          <span className="sr-only">(opens in a new tab)</span>
        </a>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCenter}>
          <Icon name="crosshair" size={16} />
          Centre
        </button>
      </div>
      <p role="status" className="t-small mt-2 min-h-5 text-alert">
        {copyState === 'failed' && 'Couldn’t copy. Select the numbers above and copy them manually.'}
      </p>
    </div>
  )
}

/* --------------------------------------------------------------------- */
/* Dashboard                                                              */
/* --------------------------------------------------------------------- */
export default function GpsMapDashboard() {
  const reducedMotion = useReducedMotion()
  const telemetry = useTelemetry()
  const buoys = telemetry.buoys
  const [selection, setSelection] = useState<Selection>(null)
  const [custom, setCustom] = useState<{ lat: number; lng: number } | null>(null)
  const [latText, setLatText] = useState('')
  const [lngText, setLngText] = useState('')
  const [errors, setErrors] = useState<{ lat: string | null; lng: string | null }>({ lat: null, lng: null })
  const [viewRequest, setViewRequest] = useState<ViewRequest | null>(null)
  const [tileStatus, setTileStatus] = useState<TileStatus>('loading')
  const [noticeHidden, setNoticeHidden] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const [night, setNight] = useState(false)
  const [cursor, setCursor] = useState<{ lat: number; lng: number } | null>(null)
  const api = useRef<MapApi | null>(null)
  const latRef = useRef<HTMLInputElement>(null)
  const lngRef = useRef<HTMLInputElement>(null)
  const requestKey = useRef(0)
  const uid = useId()

  const request = useCallback((r: Omit<Extract<ViewRequest, { kind: 'point' }>, 'key' | 'kind'> | 'overview') => {
    requestKey.current += 1
    const wide = window.matchMedia('(min-width: 62rem)').matches
    setViewRequest(
      r === 'overview'
        ? { kind: 'overview', key: requestKey.current }
        : { kind: 'point', ...r, key: requestKey.current, offsetX: wide ? 200 : 0 },
    )
  }, [])

  const selectBuoy = useCallback(
    (id: string) => {
      const b = buoys.find((x) => x.deviceId === id)
      if (!b) return
      setSelection({ kind: 'buoy', id })
      request({ lat: b.lat, lng: b.lng, zoom: 13 })
    },
    [buoys, request],
  )

  const selected = useMemo(
    () => (selection?.kind === 'buoy' ? (buoys.find((b) => b.deviceId === selection.id) ?? null) : null),
    [selection, buoys],
  )

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const lat = validateCoordinate('latitude', latText)
    const lng = validateCoordinate('longitude', lngText)
    setErrors({ lat: lat.error, lng: lng.error })
    if (lat.error) return latRef.current?.focus()
    if (lng.error) return lngRef.current?.focus()
    const point = { lat: lat.value!, lng: lng.value! }
    setCustom(point)
    setSelection({ kind: 'custom' })
    request({ ...point, zoom: 12 })
  }

  const center = () => {
    const p = selected ?? (selection?.kind === 'custom' ? custom : null)
    if (p) request({ lat: p.lat, lng: p.lng, zoom: 13 })
  }

  const onReady = useCallback((a: MapApi) => {
    api.current = a
  }, [])
  const onTileStatus = useCallback((s: TileStatus) => setTileStatus(s), [])

  const latErr = `${uid}-lat-err`
  const lngErr = `${uid}-lng-err`
  const input = (bad: boolean) =>
    `t-mono mt-1.5 block h-12 w-full rounded-xl border-0 bg-navy-950 px-3.5 text-[1rem] text-paper placeholder:text-fog/70 shadow-[inset_0_0_0_1px] outline-none transition-shadow focus:shadow-[inset_0_0_0_2px] ${
      bad ? 'shadow-alert focus:shadow-alert' : 'shadow-white/15 focus:shadow-buoy'
    }`

  const tile = TILE_STATE[tileStatus]

  const telemetryCard = (
    <TelemetryCard buoy={selected} custom={selection?.kind === 'custom' ? custom : null} onCenter={center} />
  )

  return (
    <div className="grid flex-1 lg:h-[calc(100svh-4rem)] lg:flex-none lg:grid-cols-[minmax(21rem,25rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
      {/* =============================== Map =============================== */}
      <section aria-label="Map" className={`relative order-1 ${night ? 'chart-night' : ''} h-[clamp(22rem,58svh,42rem)] landscape:max-lg:h-[calc(100svh-4rem)] lg:order-2 lg:h-full`}>
        <ErrorBoundary
          fallback={
            <div className="flex h-full items-center justify-center bg-navy-900 p-6 text-center">
              <p className="t-body max-w-sm text-mist">The map could not start. The fleet list and coordinates still work.</p>
            </div>
          }
        >
          <Suspense
            fallback={
              <div role="status" className="flex h-full items-center justify-center gap-3 bg-navy-900 text-fog">
                <svg className="spinner h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
                  <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="t-label">Loading map…</span>
              </div>
            }
          >
            <MapView
              buoys={buoys}
              selectedId={selection?.kind === 'buoy' ? selection.id : null}
              customPoint={custom}
              customSelected={selection?.kind === 'custom'}
              viewRequest={viewRequest}
              reducedMotion={reducedMotion}
              retryKey={retryKey}
              onSelectBuoy={selectBuoy}
              onSelectCustom={() => setSelection({ kind: 'custom' })}
              onTileStatus={onTileStatus}
              onCursor={setCursor}
              onReady={onReady}
            />
          </Suspense>
        </ErrorBoundary>

        {/* basemap unavailable: never pass off a blank background as a map */}
        {tileStatus === 'failed' && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[400] bg-[repeating-linear-gradient(135deg,rgb(194_204_213/0.05)_0_2px,transparent_2px_14px)]" />
        )}

        {/* top overlays */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[600] flex items-start justify-between gap-2 p-3">
          {telemetry.isDemo ? <DemoNotice className="pointer-events-auto max-w-[70%]" /> : <span />}
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <span role="status" className="t-label flex items-center gap-2 rounded-lg bg-navy-950/85 px-3 py-2 text-paper shadow-lg backdrop-blur">
              <span className={`h-2 w-2 rounded-full ${tile.dot}`} aria-hidden="true" />
              {tile.text}
            </span>
            <div className="flex flex-col gap-1.5">
              <button type="button" className="icon-btn" aria-label="Zoom in" onClick={() => api.current?.zoomIn()}>
                <Icon name="plus" />
              </button>
              <button type="button" className="icon-btn" aria-label="Zoom out" onClick={() => api.current?.zoomOut()}>
                <Icon name="minus" />
              </button>
              <button type="button" className="icon-btn" aria-label="Reset map view" title="Reset map view" onClick={() => request('overview')}>
                <Icon name="reset" />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-pressed={night}
                aria-label={night ? 'Day chart colours' : 'Night chart colours'}
                title="Day / night chart"
                onClick={() => setNight((n) => !n)}
              >
                <Icon name={night ? 'sun' : 'moon'} />
              </button>
            </div>
          </div>
        </div>

        {/* cursor readout (pointer devices) */}
        {cursor && (
          <p className="t-mono pointer-events-none absolute bottom-10 left-3 z-[600] hidden rounded-lg bg-navy-950/85 px-2.5 py-1.5 text-[0.78rem] text-mist [@media(pointer:fine)]:block">
            {formatHemisphere(cursor.lat, 'latitude', 4)} · {formatHemisphere(cursor.lng, 'longitude', 4)}
          </p>
        )}

        {/* desktop telemetry card */}
        <div className="absolute bottom-8 right-3 z-[600] hidden w-[23rem] lg:block">{telemetryCard}</div>

        {(tileStatus === 'failed' || tileStatus === 'partial') && !noticeHidden && (
          <div role="alert" className="absolute bottom-10 left-3 right-16 z-[650] max-w-md rounded-xl bg-navy-950/95 p-3 shadow-xl ring-1 ring-white/15 sm:p-4 lg:right-auto">
            <p className="t-label flex items-center gap-2 text-paper">
              <Icon name="wifi-off" size={16} />
              {tileStatus === 'failed' ? 'Map tiles could not load' : 'Some map tiles could not load'}
            </p>
            <p className="t-small mt-1 text-mist">
              Check the internet connection. Markers, coordinates, copying and Google Maps links still work.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setRetryKey((k) => k + 1)}>
                <Icon name="refresh" size={16} />
                Retry
              </button>
              <button type="button" className="btn btn-sm text-fog hover:text-paper" onClick={() => setNoticeHidden(true)}>
                Dismiss
              </button>
            </div>
          </div>
        )}
      </section>

      {/* =============================== Rail =============================== */}
      <section
        aria-labelledby="map-title"
        className="order-2 border-white/8 bg-navy-950 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:order-1 lg:min-h-0 lg:overflow-y-auto lg:border-r"
      >
        <div className="grid gap-6 px-5 pt-6 md:px-8 lg:px-6 lg:pt-7">
          <header>
            <h1 id="map-title" className="t-h2 text-paper">
              GPS Map
            </h1>
            <p className="t-small mt-2 text-mist">
              Marine tracking dashboard. Select a buoy to see its last known position and the
              telemetry a real device would report.
            </p>
          </header>

          <dl className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/[0.04] p-3">
              <dt className="t-label text-fog">Data source</dt>
              <dd className="mt-1 text-[0.9rem] text-paper">{telemetry.source}</dd>
            </div>
            <div className="rounded-xl bg-white/[0.04] p-3">
              <dt className="t-label text-fog">Live devices</dt>
              <dd className="mt-1 text-[0.9rem] text-paper">{telemetry.isDemo ? 'None connected' : buoys.length}</dd>
            </div>
          </dl>
          {telemetry.isDemo && <DemoNotice className="justify-center shadow-none" />}

          {/* mobile telemetry */}
          <div className="lg:hidden">{telemetryCard}</div>

          <div>
            <div className="flex items-baseline justify-between">
              <h2 className="t-label text-fog">Fleet</h2>
              <span className="t-mono t-small text-fog">{buoys.length} buoys</span>
            </div>
            {telemetry.status === 'error' && <p className="t-small mt-2 text-alert">Could not load buoys: {telemetry.message}</p>}
            <ul className="mt-2 grid gap-2">
              {buoys.map((b) => {
                const on = selection?.kind === 'buoy' && selection.id === b.deviceId
                return (
                  <li key={b.deviceId}>
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-label={`${b.label}, ${b.deviceId}`}
                      onClick={() => selectBuoy(b.deviceId)}
                      className={`flex min-h-16 w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left transition-colors ${
                        on ? 'bg-paper text-ink' : 'bg-white/[0.04] text-paper shadow-[inset_0_0_0_1px_rgb(194_204_213/0.08)] hover:bg-white/[0.07]'
                      }`}
                    >
                      <span className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${on ? 'bg-ink' : 'bg-white/[0.06]'}`}>
                        <span className="h-3 w-3 rounded-full bg-buoy ring-2 ring-navy-950" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="font-semibold">{b.label}</span>
                          <span className={`t-mono text-[0.72rem] ${on ? 'text-ink/60' : 'text-fog'}`}>{b.deviceId}</span>
                        </span>
                        <span className={`t-mono block text-[0.8rem] ${on ? 'text-ink/70' : 'text-mist'}`}>
                          {formatDecimal(b.lat, 4)}, {formatDecimal(b.lng, 4)}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <form onSubmit={onSubmit} noValidate aria-labelledby={`${uid}-form`}>
            <h2 id={`${uid}-form`} className="t-label text-fog">
              Enter coordinates
            </h2>
            <p className="t-small mt-1 text-fog">Decimal degrees. Use a minus sign for south and west.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <div>
                <label htmlFor={`${uid}-lat`} className="t-label text-paper">
                  Latitude
                </label>
                <input
                  ref={latRef}
                  id={`${uid}-lat`}
                  name="latitude"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="23.6100"
                  value={latText}
                  onChange={(e) => {
                    setLatText(e.target.value)
                    if (errors.lat) setErrors((x) => ({ ...x, lat: null }))
                  }}
                  aria-invalid={!!errors.lat}
                  aria-describedby={errors.lat ? latErr : undefined}
                  className={input(!!errors.lat)}
                />
                {errors.lat && (
                  <p id={latErr} className="t-small mt-1.5 font-medium text-alert">
                    {errors.lat}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor={`${uid}-lng`} className="t-label text-paper">
                  Longitude
                </label>
                <input
                  ref={lngRef}
                  id={`${uid}-lng`}
                  name="longitude"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="58.5900"
                  value={lngText}
                  onChange={(e) => {
                    setLngText(e.target.value)
                    if (errors.lng) setErrors((x) => ({ ...x, lng: null }))
                  }}
                  aria-invalid={!!errors.lng}
                  aria-describedby={errors.lng ? lngErr : undefined}
                  className={input(!!errors.lng)}
                />
                {errors.lng && (
                  <p id={lngErr} className="t-small mt-1.5 font-medium text-alert">
                    {errors.lng}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="submit" className="btn btn-primary">
                <Icon name="pin" size={18} />
                Show on Map
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => request('overview')}>
                Reset map view
              </button>
            </div>
          </form>

          <p className="t-small text-fog">
            Nothing on this page comes from a real device or updates live. Sample positions were
            chosen offshore of Muscat and checked to be in the sea. A future backend can replace the
            demonstration data through the telemetry provider without changing this dashboard.
          </p>
        </div>
      </section>
    </div>
  )
}
