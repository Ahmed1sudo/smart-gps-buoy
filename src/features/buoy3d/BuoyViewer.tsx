import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react'
import ErrorBoundary from '../../components/common/ErrorBoundary'
import PageLoading from '../../components/common/PageLoading'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import BuoyFallback from './BuoyFallback'
import { BUOY_PARTS, PART_BY_ID, type BuoyPartId, type LightMode, type ViewMode } from './buoyParts'
import type { BuoySceneHandle } from './BuoyScene'
import { isWebGLAvailable } from './webgl'

const BuoyScene = lazy(() => import('./BuoyScene'))

const FAIL_MESSAGE =
  'The interactive 3D viewer could not start in this browser, so the concept drawing is shown instead. Everything else on the site still works.'
const NO_WEBGL_MESSAGE =
  'Your browser or device does not support WebGL, which the 3D viewer needs. Here is the concept drawing with a description of every component.'

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-abyss/75 text-foam shadow-[inset_0_0_0_1px_rgb(169_195_204/0.3)] backdrop-blur transition-colors hover:bg-abyss"
    >
      {children}
    </button>
  )
}

export default function BuoyViewer() {
  const reducedMotion = useReducedMotion()
  const [webgl] = useState(isWebGLAvailable)
  const [mode, setMode] = useState<ViewMode>('assembled')
  const [light, setLight] = useState<LightMode>('day')
  const [selected, setSelected] = useState<BuoyPartId | null>(null)
  const [ready, setReady] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const [wheelHint, setWheelHint] = useState(false)
  const scene = useRef<BuoySceneHandle>(null)
  const stage = useRef<HTMLDivElement>(null)
  const zoomArmed = useRef(false)
  const hintTimer = useRef<number | undefined>(undefined)

  /*
   * Scroll-wheel zoom only works after the visitor has clicked or touched the
   * model, so scrolling down the page never gets trapped by the canvas.
   */
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (zoomArmed.current) return
      e.stopPropagation()
      setWheelHint(true)
      window.clearTimeout(hintTimer.current)
      hintTimer.current = window.setTimeout(() => setWheelHint(false), 1800)
    }
    const arm = () => {
      zoomArmed.current = true
      setInteracted(true)
      setWheelHint(false)
    }
    const disarm = () => {
      zoomArmed.current = false
    }
    el.addEventListener('wheel', onWheel, { capture: true, passive: true })
    el.addEventListener('pointerdown', arm)
    el.addEventListener('pointerleave', disarm)
    return () => {
      el.removeEventListener('wheel', onWheel, { capture: true })
      el.removeEventListener('pointerdown', arm)
      el.removeEventListener('pointerleave', disarm)
      window.clearTimeout(hintTimer.current)
    }
  }, [webgl])

  const onStageKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = scene.current
    if (!s || e.target !== e.currentTarget) return
    const step = Math.PI / 12
    const actions: Record<string, () => void> = {
      ArrowLeft: () => s.rotate(-step, 0),
      ArrowRight: () => s.rotate(step, 0),
      ArrowUp: () => s.rotate(0, -step / 1.5),
      ArrowDown: () => s.rotate(0, step / 1.5),
      '+': () => s.zoom(1),
      '=': () => s.zoom(1),
      '-': () => s.zoom(-1),
      '0': () => s.resetView(),
    }
    const act = actions[e.key]
    if (act) {
      e.preventDefault()
      setInteracted(true)
      act()
    }
  }

  const selectedPart = selected ? PART_BY_ID[selected] : null
  const night = light === 'night'

  return (
    <div className="grid flex-1 grid-rows-[auto] lg:grid-cols-[minmax(0,1fr)_minmax(21rem,26rem)] lg:grid-rows-1">
      {/* ------------------ Stage ------------------ */}
      <div className="relative order-1 h-[min(64svh,42rem)] min-h-[22rem] overflow-hidden landscape:max-lg:h-[calc(100svh-4rem)] lg:order-none lg:h-auto lg:min-h-[36rem]">
        {/* backdrops, cross-faded for Day / Night */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: 'linear-gradient(180deg,#d9e8ea 0%,#e8efec 46%,#b6d2d6 100%)',
            opacity: night ? 0 : 1,
          }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: 'radial-gradient(120% 90% at 50% 40%,#0c3d55 0%,#06293b 45%,#020f17 100%)',
            opacity: night ? 1 : 0,
          }}
          aria-hidden="true"
        />

        <div
          ref={stage}
          role="application"
          aria-roledescription="3D model viewer"
          aria-label="Smart GPS Buoy 3D model. Use arrow keys to rotate, plus and minus to zoom, 0 to reset. Choose components from the list."
          tabIndex={webgl ? 0 : -1}
          onKeyDown={onStageKey}
          className="absolute inset-0"
        >
          {webgl ? (
            <ErrorBoundary fallback={<BuoyFallback reason={FAIL_MESSAGE} />}>
              <Suspense fallback={<PageLoading label="Loading 3D model…" className="absolute inset-0 min-h-0 text-ink/70" />}>
                <BuoyScene
                  handleRef={scene}
                  mode={mode}
                  light={light}
                  selected={selected}
                  onSelect={setSelected}
                  reducedMotion={reducedMotion}
                  onReady={() => setReady(true)}
                />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <BuoyFallback reason={NO_WEBGL_MESSAGE} />
          )}
        </div>

        {webgl && (
          <>
            {/* Top controls */}
            <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-1.5 p-2 sm:gap-2 sm:p-4">
              <div className="segmented pointer-events-auto" role="group" aria-label="Model view">
                <button type="button" aria-pressed={mode === 'assembled'} onClick={() => setMode('assembled')}>
                  Assembled
                </button>
                <button type="button" aria-pressed={mode === 'exploded'} onClick={() => setMode('exploded')}>
                  Exploded
                </button>
              </div>
              <div className="segmented pointer-events-auto" role="group" aria-label="Lighting">
                <button type="button" aria-pressed={!night} onClick={() => setLight('day')} aria-label="Day mode">
                  <span className="flex items-center gap-1.5">
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <circle cx="12" cy="12" r="4.2" />
                      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" strokeLinecap="round" />
                    </svg>
                    <span className="hidden sm:inline">Day</span>
                  </span>
                </button>
                <button type="button" aria-pressed={night} onClick={() => setLight('night')} aria-label="Night mode">
                  <span className="flex items-center gap-1.5">
                    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" strokeLinejoin="round" />
                    </svg>
                    <span className="hidden sm:inline">Night</span>
                  </span>
                </button>
              </div>
            </div>

            {/* Bottom controls */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 sm:p-4">
              <p
                className={`type-label pointer-events-none max-w-[17rem] rounded-2xl px-3 py-2 text-[0.82rem] leading-snug transition-opacity duration-500 ${
                  night ? 'bg-abyss/70 text-foam' : 'bg-foam/80 text-ink'
                } ${(interacted && !wheelHint) || !ready ? 'opacity-0' : 'opacity-100'}`}
                aria-hidden={interacted && !wheelHint}
              >
                {wheelHint ? (
                  'Click the model first, then scroll to zoom.'
                ) : (
                  <>
                    <span className="hidden [@media(pointer:fine)]:inline">Drag to rotate. Click a part to inspect it.</span>
                    <span className="[@media(pointer:fine)]:hidden">Drag to rotate, pinch to zoom. Tap a part to inspect it.</span>
                  </>
                )}
              </p>
              <div className="pointer-events-auto flex gap-2">
                <IconButton label="Zoom in" onClick={() => scene.current?.zoom(1)}>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                </IconButton>
                <IconButton label="Zoom out" onClick={() => scene.current?.zoom(-1)}>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <path d="M5 12h14" strokeLinecap="round" />
                  </svg>
                </IconButton>
                <IconButton label="Reset camera" onClick={() => scene.current?.resetView()}>
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M4 12a8 8 0 1 0 2.4-5.7" strokeLinecap="round" />
                    <path d="M4 4v4.5h4.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </IconButton>
              </div>
            </div>
          </>
        )}
      </div>

      {/* ------------------ Side panel ------------------ */}
      <aside
        aria-label="Buoy components"
        className="order-2 border-t border-mist/15 bg-abyss px-5 py-8 md:px-8 lg:order-none lg:max-h-[calc(100svh-4rem)] lg:overflow-y-auto lg:border-l lg:border-t-0 lg:py-10"
      >
        <h1 className="type-heading text-[clamp(1.9rem,4vw,2.6rem)] text-foam">Explore the Buoy</h1>
        <p className="mt-3 font-serif text-[1.02rem] leading-relaxed text-mist">
          A 3D concept model of our design. Proportions are approximate: no physical dimensions have
          been set yet.
        </p>

        <div
          className="mt-7 min-h-[11.5rem] rounded-xl bg-deep p-5 shadow-[inset_0_0_0_1px_rgb(127_209_199/0.25)]"
          aria-live="polite"
        >
          {selectedPart ? (
            <>
              <p className="type-label text-sm text-seafoam">Selected component</p>
              <h2 className="type-heading mt-1 text-2xl text-buoy">{selectedPart.name}</h2>
              <p className="mt-3 font-serif text-[1.02rem] leading-relaxed text-foam/90">{selectedPart.purpose}</p>
            </>
          ) : (
            <>
              <h2 className="type-heading text-xl text-foam">Pick a component</h2>
              <p className="mt-2 font-serif text-[1.02rem] leading-relaxed text-mist">
                Select a part on the model or from the list below to see what it does. Exploded View
                separates the parts so each one is easier to reach.
              </p>
            </>
          )}
        </div>

        <ul className="mt-6 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-1" aria-label="Components">
          {BUOY_PARTS.map((p) => {
            const active = selected === p.id
            return (
              <li key={p.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(active ? null : p.id)}
                  className={`type-label flex min-h-12 w-full items-center gap-3 rounded-lg px-3.5 text-left text-[0.98rem] transition-colors ${
                    active
                      ? 'bg-buoy text-ink'
                      : 'bg-transparent text-foam shadow-[inset_0_0_0_1px_rgb(169_195_204/0.2)] hover:bg-deep'
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/20"
                    style={{ background: p.swatch }}
                    aria-hidden="true"
                  />
                  {p.name}
                </button>
              </li>
            )
          })}
        </ul>

        {webgl && (
          <p className="mt-7 font-serif text-[0.95rem] leading-relaxed text-mist">
            Night mode shows how the LED ring is meant to make the buoy visible in low light. It is
            an illustration, not a measured lighting result.
          </p>
        )}
      </aside>
    </div>
  )
}
