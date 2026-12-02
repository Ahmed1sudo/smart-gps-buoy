import { lazy, Suspense, useCallback, useId, useRef, useState, type FormEvent } from 'react'
import BuoyGlyph from '../../components/common/BuoyGlyph'
import ErrorBoundary from '../../components/common/ErrorBoundary'
import PageLoading from '../../components/common/PageLoading'
import { useClipboard } from '../../hooks/useClipboard'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { formatDecimal, formatHemisphere, formatPair, validateCoordinate } from './coordinates'
import type { TileStatus, ViewRequest } from './MapView'
import { SAMPLE_BUOYS } from './sampleBuoys'

const MapView = lazy(() => import('./MapView'))

type Selection = { kind: 'sample'; id: string } | { kind: 'custom' } | null

function DemoBadge({ className = '' }: { className?: string }) {
  return (
    <p
      className={`type-label inline-flex items-center gap-2 rounded-full bg-buoy px-3.5 py-2 text-[0.85rem] text-ink shadow-md ${className}`}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0" aria-hidden="true">
        <circle cx="10" cy="10" r="8.2" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M10 5.5v5.2M10 13.6v.9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      Demo data — no live device connected
    </p>
  )
}

function MapUnavailable() {
  return (
    <div className="flex h-full items-center justify-center bg-deep p-6 text-center">
      <div className="max-w-sm">
        <h2 className="type-heading text-xl text-foam">The map could not start</h2>
        <p className="mt-2 font-serif text-mist">
          Something went wrong while loading the map. The sample buoy positions are still listed in
          the panel, and you can copy their coordinates.
        </p>
      </div>
    </div>
  )
}

export default function GpsMapDashboard() {
  const reducedMotion = useReducedMotion()
  const [selection, setSelection] = useState<Selection>(null)
  const [custom, setCustom] = useState<{ lat: number; lng: number } | null>(null)
  const [latText, setLatText] = useState('')
  const [lngText, setLngText] = useState('')
  const [errors, setErrors] = useState<{ lat: string | null; lng: string | null }>({ lat: null, lng: null })
  const [viewRequest, setViewRequest] = useState<ViewRequest | null>(null)
  const [tileStatus, setTileStatus] = useState<TileStatus>('loading')
  const [retryKey, setRetryKey] = useState(0)
  const [tileNoticeHidden, setTileNoticeHidden] = useState(false)
  const { state: copyState, copy } = useClipboard()
  const latRef = useRef<HTMLInputElement>(null)
  const lngRef = useRef<HTMLInputElement>(null)
  const uid = useId()
  const requestKey = useRef(0)

  const requestView = (lat: number, lng: number, zoom: number) => {
    requestKey.current += 1
    setViewRequest({ kind: 'point', lat, lng, zoom, key: requestKey.current })
  }

  const selectBuoy = useCallback((id: string) => {
    const b = SAMPLE_BUOYS.find((x) => x.id === id)
    if (!b) return
    setSelection({ kind: 'sample', id })
    requestKey.current += 1
    setViewRequest({ kind: 'point', lat: b.lat, lng: b.lng, zoom: 13, key: requestKey.current })
  }, [])

  const selectCustom = useCallback(() => {
    setSelection({ kind: 'custom' })
  }, [])

  const handleTileStatus = useCallback((s: TileStatus) => setTileStatus(s), [])

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const lat = validateCoordinate('latitude', latText)
    const lng = validateCoordinate('longitude', lngText)
    setErrors({ lat: lat.error, lng: lng.error })
    if (lat.error) {
      latRef.current?.focus()
      return
    }
    if (lng.error) {
      lngRef.current?.focus()
      return
    }
    const point = { lat: lat.value!, lng: lng.value! }
    setCustom(point)
    setSelection({ kind: 'custom' })
    requestView(point.lat, point.lng, 12)
  }

  const resetView = () => {
    requestKey.current += 1
    setViewRequest({ kind: 'overview', key: requestKey.current })
  }

  // What is currently selected, in one shape
  const active =
    selection?.kind === 'sample'
      ? (() => {
          const b = SAMPLE_BUOYS.find((x) => x.id === selection.id)!
          return { title: b.label, note: `${b.area}. Sample position.`, lat: b.lat, lng: b.lng }
        })()
      : selection?.kind === 'custom' && custom
        ? { title: 'Your coordinates', note: 'Entered manually.', lat: custom.lat, lng: custom.lng }
        : null

  const latErrId = `${uid}-lat-err`
  const lngErrId = `${uid}-lng-err`
  const inputClass = (hasError: boolean) =>
    `tabular mt-1.5 block h-12 w-full rounded-lg border-0 bg-abyss px-3.5 text-[1.05rem] text-foam placeholder:text-mist/70 shadow-[inset_0_0_0_1.5px] focus:outline-none focus-visible:outline-none focus:shadow-[inset_0_0_0_2.5px] ${
      hasError ? 'shadow-alert focus:shadow-alert' : 'shadow-mist/35 focus:shadow-buoy'
    }`

  return (
    <div className="grid flex-1 lg:h-[calc(100svh-4rem)] lg:grid-cols-[minmax(22rem,27rem)_minmax(0,1fr)]">
      {/* ------------------ Map ------------------ */}
      <div className="relative order-1 h-[clamp(20rem,56svh,40rem)] landscape:max-lg:h-[calc(100svh-4rem)] lg:order-2 lg:h-full">
        <ErrorBoundary fallback={<MapUnavailable />}>
          <Suspense fallback={<PageLoading label="Loading map…" className="h-full min-h-0 bg-deep" />}>
            <MapView
              buoys={SAMPLE_BUOYS}
              selectedId={selection?.kind === 'sample' ? selection.id : null}
              customPoint={custom}
              customSelected={selection?.kind === 'custom'}
              viewRequest={viewRequest}
              reducedMotion={reducedMotion}
              retryKey={retryKey}
              onSelectBuoy={selectBuoy}
              onSelectCustom={selectCustom}
              onTileStatus={handleTileStatus}
            />
          </Suspense>
        </ErrorBoundary>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-[600] flex justify-center p-3 sm:justify-start">
          <DemoBadge />
        </div>

        {tileStatus === 'failed' && !tileNoticeHidden && (
          <div
            role="alert"
            className="absolute bottom-3 left-3 right-16 z-[600] mx-auto max-w-md rounded-xl bg-abyss/95 p-3 shadow-xl ring-1 ring-mist/25 sm:bottom-6 sm:p-4"
          >
            <p className="type-label text-foam">Map tiles could not load</p>
            <p className="mt-1 hidden font-serif text-[0.97rem] leading-snug text-mist sm:block">
              Check your internet connection. Markers, coordinates and copying still work on the
              blank chart.
            </p>
            <p className="mt-0.5 font-serif text-[0.9rem] leading-snug text-mist sm:hidden">
              Markers and coordinates still work.
            </p>
            <div className="mt-2 flex flex-wrap gap-2 sm:mt-3">
              <button
                type="button"
                className="btn btn-line min-h-11 px-4 py-2 text-sm"
                onClick={() => setRetryKey((k) => k + 1)}
              >
                Try again
              </button>
              <button
                type="button"
                className="btn min-h-11 px-4 py-2 text-sm text-mist hover:text-foam"
                onClick={() => setTileNoticeHidden(true)}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ------------------ Panel ------------------ */}
      <section
        aria-labelledby="map-title"
        className="order-2 bg-abyss px-5 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-7 md:px-8 lg:order-1 lg:overflow-y-auto lg:border-r lg:border-mist/15 lg:pt-9"
      >
        <h1 id="map-title" className="type-heading text-[clamp(1.9rem,4vw,2.6rem)] text-foam">
          GPS Map
        </h1>
        <p className="mt-2 font-serif text-[1.02rem] leading-relaxed text-mist">
          Sample buoy positions off the Muscat coast. Select a buoy or enter your own coordinates to
          see how a reported position would appear.
        </p>

        {/* Sample buoys */}
        <h2 className="type-label mt-7 text-[0.95rem] text-mist">Sample buoys</h2>
        <ul className="mt-2 grid gap-2">
          {SAMPLE_BUOYS.map((b) => {
            const isSel = selection?.kind === 'sample' && selection.id === b.id
            return (
              <li key={b.id}>
                <button
                  type="button"
                  aria-pressed={isSel}
                  onClick={() => selectBuoy(b.id)}
                  className={`group flex min-h-14 w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                    isSel
                      ? 'bg-buoy text-ink'
                      : 'bg-deep/60 text-foam shadow-[inset_0_0_0_1px_rgb(169_195_204/0.18)] hover:bg-deep'
                  }`}
                >
                  <BuoyGlyph className="h-9 w-7 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="type-label block text-[1rem]">{b.label}</span>
                    <span className={`tabular block truncate text-[0.85rem] ${isSel ? 'text-ink/75' : 'text-mist'}`}>
                      {formatDecimal(b.lat, 3)}, {formatDecimal(b.lng, 3)}
                    </span>
                  </span>
                  {isSel && <span className="type-label text-[0.8rem]">Selected</span>}
                </button>
              </li>
            )
          })}
        </ul>

        {/* Readout */}
        <div className="mt-6 rounded-xl bg-deep p-4 shadow-[inset_0_0_0_1px_rgb(127_209_199/0.22)]" aria-live="polite">
          {active ? (
            <>
              <h2 className="type-heading text-xl text-buoy">{active.title}</h2>
              <p className="mt-0.5 font-serif text-[0.92rem] text-mist">{active.note}</p>
              <dl className="tabular mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[1rem]">
                <dt className="type-label text-mist">Latitude</dt>
                <dd className="select-all text-foam">
                  {formatDecimal(active.lat)}{' '}
                  <span className="text-mist">({formatHemisphere(active.lat, 'latitude')})</span>
                </dd>
                <dt className="type-label text-mist">Longitude</dt>
                <dd className="select-all text-foam">
                  {formatDecimal(active.lng)}{' '}
                  <span className="text-mist">({formatHemisphere(active.lng, 'longitude')})</span>
                </dd>
              </dl>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  className="btn btn-buoy min-h-11 px-4 py-2 text-[0.95rem]"
                  onClick={() => copy(formatPair(active.lat, active.lng))}
                >
                  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <rect x="8" y="8" width="12" height="12" rx="2" />
                    <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
                  </svg>
                  Copy coordinates
                </button>
                <span role="status" className="type-label text-[0.9rem] text-seafoam">
                  {copyState === 'copied' && 'Coordinates copied'}
                  {copyState === 'failed' && (
                    <span className="text-alert">Couldn’t copy. Select the numbers and copy them manually.</span>
                  )}
                </span>
              </div>
            </>
          ) : (
            <>
              <h2 className="type-heading text-lg text-foam">No position selected</h2>
              <p className="mt-1 font-serif text-[0.98rem] text-mist">
                Choose a sample buoy, tap a marker on the map, or enter coordinates below.
              </p>
            </>
          )}
        </div>

        {/* Manual entry */}
        <form onSubmit={onSubmit} noValidate className="mt-7" aria-labelledby={`${uid}-form-title`}>
          <h2 id={`${uid}-form-title`} className="type-label text-[0.95rem] text-mist">
            Enter coordinates
          </h2>
          <p className="mt-1 font-serif text-[0.93rem] text-mist/90">
            Decimal degrees. Use a minus sign for south and west.
          </p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div>
              <label htmlFor={`${uid}-lat`} className="type-label text-[0.95rem] text-foam">
                Latitude
              </label>
              <input
                ref={latRef}
                id={`${uid}-lat`}
                name="latitude"
                type="text"
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="23.6100"
                value={latText}
                onChange={(e) => {
                  setLatText(e.target.value)
                  if (errors.lat) setErrors((er) => ({ ...er, lat: null }))
                }}
                aria-invalid={!!errors.lat}
                aria-describedby={errors.lat ? latErrId : undefined}
                className={inputClass(!!errors.lat)}
              />
              {errors.lat && (
                <p id={latErrId} className="mt-1.5 text-[0.9rem] font-semibold text-alert">
                  {errors.lat}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={`${uid}-lng`} className="type-label text-[0.95rem] text-foam">
                Longitude
              </label>
              <input
                ref={lngRef}
                id={`${uid}-lng`}
                name="longitude"
                type="text"
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                placeholder="58.5900"
                value={lngText}
                onChange={(e) => {
                  setLngText(e.target.value)
                  if (errors.lng) setErrors((er) => ({ ...er, lng: null }))
                }}
                aria-invalid={!!errors.lng}
                aria-describedby={errors.lng ? lngErrId : undefined}
                className={inputClass(!!errors.lng)}
              />
              {errors.lng && (
                <p id={lngErrId} className="mt-1.5 text-[0.9rem] font-semibold text-alert">
                  {errors.lng}
                </p>
              )}
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="submit" className="btn btn-buoy">
              Show on Map
            </button>
            <button type="button" className="btn btn-line" onClick={resetView}>
              Reset map view
            </button>
          </div>
        </form>

        <p className="mt-8 font-serif text-[0.9rem] leading-relaxed text-mist/90">
          None of these markers comes from a real device and nothing here updates live. In the full
          concept, a communication link (not yet chosen) would deliver the buoy’s position to the
          fisherman.
        </p>
      </section>
    </div>
  )
}
