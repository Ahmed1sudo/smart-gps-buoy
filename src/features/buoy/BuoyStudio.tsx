import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import ErrorBoundary from '../../components/common/ErrorBoundary'
import Icon, { type IconName } from '../../components/icons/Icon'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { INVENTORY, INVENTORY_BY_ID, type InventoryId, type MeshId } from './model/parts'
import { WIRE_BY_ID, type WireKind } from './model/wiring'
import { detectQuality, isWebGLAvailable } from './scene/capabilities'
import type { StudioHandle } from './scene/StudioScene'
import type { StudioState, ViewMode } from './scene/studioTypes'
import Inspector from './ui/Inspector'
import Inventory from './ui/Inventory'
import StudioFallback from './ui/StudioFallback'
import WiringLegend from './ui/WiringLegend'

const StudioScene = lazy(() => import('./scene/StudioScene'))

const MODES: { id: ViewMode; label: string; icon: IconName; hint: string }[] = [
  { id: 'assembled', label: 'Assembled', icon: 'assembled', hint: 'The complete buoy' },
  { id: 'exploded', label: 'Exploded', icon: 'exploded', hint: 'Every part separated along its assembly axis' },
  { id: 'cutaway', label: 'Cutaway', icon: 'cutaway', hint: 'A section through the housing' },
  { id: 'wiring', label: 'Wiring', icon: 'wiring', hint: 'Power, data and antenna connections' },
]

/** Map a clicked mesh to the inventory entry it belongs to. */
function inventoryForMesh(id: MeshId): InventoryId | null {
  if (id === 'cell-module') return 'lte-modem'
  const item = INVENTORY.find((i) => Array.isArray(i.meshes) && i.meshes.includes(id))
  return item?.id ?? null
}

function nameOf(id: string): string {
  const inv = inventoryForMesh(id as MeshId)
  if (inv) return INVENTORY_BY_ID[inv].name
  return WIRE_BY_ID[id]?.name ?? ''
}

/** `?render=assembled|exploded|cutaway|wiring` hides the UI for producing still renders. */
function readRenderMode(): ViewMode | null {
  if (typeof window === 'undefined') return null
  const r = new URLSearchParams(window.location.search).get('render')
  return r === 'assembled' || r === 'exploded' || r === 'cutaway' || r === 'wiring' ? r : null
}

export default function BuoyStudio() {
  const [renderMode] = useState(readRenderMode)
  const reducedMotion = useReducedMotion()
  const [webgl] = useState(isWebGLAvailable)
  const [quality] = useState(detectQuality)
  const [state, setState] = useState<StudioState>({
    mode: renderMode ?? 'assembled',
    light: 'day',
    open: false,
    cut: 0.55,
    flow: false,
    hiddenKinds: [],
    selected: null,
  })
  const [hovered, setHovered] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [interacted, setInteracted] = useState(false)
  const [wheelHint, setWheelHint] = useState(false)
  const [compact, setCompact] = useState(false)
  const scene = useRef<StudioHandle>(null)
  const stage = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const zoomArmed = useRef(false)
  const hintTimer = useRef<number | undefined>(undefined)
  const inspectorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 61.99rem)')
    const set = () => setCompact(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])

  /* Scroll-wheel zoom only after the model has been clicked, so the page never gets trapped. */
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
    const move = (e: PointerEvent) => {
      if (!tip.current) return
      const r = el.getBoundingClientRect()
      tip.current.style.transform = `translate(${e.clientX - r.left + 14}px, ${e.clientY - r.top + 14}px)`
    }
    el.addEventListener('wheel', onWheel, { capture: true, passive: true })
    el.addEventListener('pointerdown', arm)
    el.addEventListener('pointerleave', disarm)
    el.addEventListener('pointermove', move)
    return () => {
      el.removeEventListener('wheel', onWheel, { capture: true })
      el.removeEventListener('pointerdown', arm)
      el.removeEventListener('pointerleave', disarm)
      el.removeEventListener('pointermove', move)
      window.clearTimeout(hintTimer.current)
    }
  }, [webgl])

  const update = useCallback((patch: Partial<StudioState>) => setState((s) => ({ ...s, ...patch })), [])

  const setMode = (mode: ViewMode) =>
    setState((s) => ({
      ...s,
      mode,
      // the wiring view starts with the animation on; it is an explicit toggle afterwards
      flow: mode === 'wiring' && s.mode !== 'wiring' ? !reducedMotion : s.flow,
      selected: s.selected?.type === 'wire' && mode !== 'wiring' ? null : s.selected,
    }))

  const toggleOpen = () =>
    setState((s) =>
      s.mode === 'exploded' ? { ...s, mode: 'assembled', open: true } : { ...s, open: !s.open },
    )

  const onPickPart = useCallback((id: MeshId) => {
    if ((id as string) === '__none__') return setState((s) => ({ ...s, selected: null }))
    const inv = inventoryForMesh(id)
    if (!inv) return
    setInteracted(true)
    setState((s) => ({
      ...s,
      selected: s.selected?.type === 'part' && s.selected.id === inv ? null : { type: 'part', id: inv },
    }))
  }, [])

  const onPickWire = useCallback((id: string) => {
    setInteracted(true)
    setState((s) => ({
      ...s,
      selected: s.selected?.type === 'wire' && s.selected.id === id ? null : { type: 'wire', id },
    }))
  }, [])

  const selectInventory = (id: InventoryId) => {
    const deselect = state.selected?.type === 'part' && state.selected.id === id
    setState((s) => ({
      ...s,
      selected: s.selected?.type === 'part' && s.selected.id === id ? null : { type: 'part', id },
    }))
    // On desktop the list scrolls inside the side panel; bring the inspector back into view
    // so the explanation appears next to the highlighted part.
    if (!deselect && !compact) {
      requestAnimationFrame(() =>
        inspectorRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' }),
      )
    }
  }

  const toggleKind = (k: WireKind) =>
    setState((s) => ({
      ...s,
      hiddenKinds: s.hiddenKinds.includes(k) ? s.hiddenKinds.filter((x) => x !== k) : [...s.hiddenKinds, k],
    }))

  const onStageKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = scene.current
    if (!s || e.target !== e.currentTarget) return
    const step = Math.PI / 12
    const map: Record<string, () => void> = {
      ArrowLeft: () => s.rotate(-step, 0),
      ArrowRight: () => s.rotate(step, 0),
      ArrowUp: () => s.rotate(0, -step / 1.5),
      ArrowDown: () => s.rotate(0, step / 1.5),
      '+': () => s.zoom(1),
      '=': () => s.zoom(1),
      '-': () => s.zoom(-1),
      '0': () => s.reset(),
      Escape: () => update({ selected: null }),
    }
    const fn = map[e.key]
    if (fn) {
      e.preventDefault()
      setInteracted(true)
      fn()
    }
  }

  const night = state.light === 'night'
  const selectedName = useMemo(() => {
    if (!state.selected) return null
    return state.selected.type === 'part' ? INVENTORY_BY_ID[state.selected.id].name : WIRE_BY_ID[state.selected.id].name
  }, [state.selected])
  const activeMode = MODES.find((m) => m.id === state.mode)!

  /* --------------------------- Contextual controls --------------------------- */
  const cutControl = (
    <div className={compact ? '' : 'panel flex items-center gap-4 px-4 py-3'}>
      <label htmlFor="cut-depth" className="t-label shrink-0 text-paper">
        Section depth
      </label>
      <input
        id="cut-depth"
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(state.cut * 100)}
        onChange={(e) => update({ cut: Number(e.target.value) / 100 })}
        className="h-11 w-full min-w-[9rem] accent-[#f2be22]"
        aria-valuetext={`${Math.round(state.cut * 100)} percent`}
      />
      <span className="t-mono t-small w-10 shrink-0 text-right text-mist">{Math.round(state.cut * 100)}%</span>
    </div>
  )
  const wiringControl = (
    <WiringLegend hidden={state.hiddenKinds} flow={state.flow} onToggleKind={toggleKind} onToggleFlow={() => update({ flow: !state.flow })} compact={compact} />
  )

  return (
    <div className="grid flex-1 grid-cols-[minmax(0,1fr)] lg:h-[calc(100svh-4rem)] lg:flex-none lg:grid-cols-[minmax(0,1fr)_minmax(22rem,27rem)] lg:grid-rows-[minmax(0,1fr)]">
      {/* ================================ Stage ================================ */}
      <section
        aria-label="3D engineering studio"
        className="relative h-[min(68svh,46rem)] min-h-[24rem] overflow-hidden landscape:max-lg:h-[calc(100svh-4rem)] lg:h-full"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-700"
          style={{ background: 'radial-gradient(120% 90% at 50% 38%, #f4f2ee 0%, #e3e2de 46%, #c9ccce 100%)', opacity: night ? 0 : 1 }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-700"
          style={{ background: 'radial-gradient(110% 85% at 50% 40%, #12263c 0%, #0a1726 50%, #04090f 100%)', opacity: night ? 1 : 0 }}
        />

        <div
          ref={stage}
          role="application"
          aria-roledescription="3D model viewer"
          aria-label="Smart GPS Buoy 3D engineering model. Arrow keys rotate, plus and minus zoom, 0 resets the view, Escape clears the selection."
          tabIndex={webgl ? 0 : -1}
          onKeyDown={onStageKey}
          className="absolute inset-0"
        >
          {webgl ? (
            <ErrorBoundary fallback={<StudioFallback reason="failed" />}>
              <Suspense fallback={<StageLoading night={night} />}>
                <StudioScene
                  state={state}
                  q={quality}
                  reducedMotion={reducedMotion}
                  hovered={hovered}
                  onPickPart={onPickPart}
                  onPickWire={onPickWire}
                  onHover={setHovered}
                  onReady={() => setReady(true)}
                  handleRef={scene}
                  compact={compact}
                />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <StudioFallback reason="no-webgl" />
          )}
        </div>

        {webgl && !renderMode && (
          <>
            {/* hover tooltip */}
            <div
              ref={tip}
              aria-hidden="true"
              className={`pointer-events-none absolute left-0 top-0 z-10 rounded-md bg-ink/90 px-2 py-1 text-xs font-medium text-paper shadow-lg transition-opacity duration-150 ${
                hovered && !compact ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {hovered ? nameOf(hovered) : ''}
            </div>

            {/* ---- top controls ---- */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2 sm:p-4">
              <div className="seg pointer-events-auto" role="group" aria-label="View mode">
                {MODES.map((m) => {
                  const on = state.mode === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={on}
                      aria-label={compact && !on ? m.label : undefined}
                      title={m.hint}
                      onClick={() => setMode(m.id)}
                      className="flex items-center gap-1.5 !px-2.5 sm:!px-3"
                    >
                      <Icon name={m.icon} size={18} />
                      <span className={compact && !on ? 'sr-only' : compact ? 'max-[419px]:sr-only' : ''}>{m.label}</span>
                    </button>
                  )
                })}
              </div>
              <div className="pointer-events-auto flex flex-col items-end gap-2 sm:flex-row">
                <div className="seg" role="group" aria-label="Lighting">
                  <button type="button" aria-pressed={!night} onClick={() => update({ light: 'day' })} aria-label="Day lighting" className="flex items-center gap-1.5">
                    <Icon name="sun" size={18} />
                    <span className="hidden xl:inline">Day</span>
                  </button>
                  <button type="button" aria-pressed={night} onClick={() => update({ light: 'night' })} aria-label="Night lighting" className="flex items-center gap-1.5">
                    <Icon name="moon" size={18} />
                    <span className="hidden xl:inline">Night</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={toggleOpen}
                  aria-pressed={state.open && state.mode !== 'exploded'}
                  className="btn btn-sm min-h-11 min-w-11 justify-center bg-paper px-3 text-ink hover:bg-white sm:px-4"
                  aria-label={state.open && state.mode !== 'exploded' ? 'Close housing' : 'Open housing'}
                >
                  <Icon name={state.open && state.mode !== 'exploded' ? 'close' : 'open'} size={18} />
                  <span className="hidden sm:inline lg:hidden xl:inline">{state.open && state.mode !== 'exploded' ? 'Close housing' : 'Open housing'}</span>
                </button>
              </div>
            </div>

            {/* ---- bottom controls ---- */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-2 sm:p-4">
              <div className="pointer-events-auto min-w-0 max-w-[min(40rem,100%)]">
                {!compact && state.mode === 'cutaway' && cutControl}
                {!compact && state.mode === 'wiring' && wiringControl}
                {compact && selectedName && (
                  <button
                    type="button"
                    onClick={() => inspectorRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })}
                    className="flex min-h-11 max-w-[15rem] items-center gap-2 rounded-xl bg-ink/90 px-3 text-left text-sm font-medium text-paper shadow-lg"
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#4aa8ff]" aria-hidden="true" />
                    <span className="truncate">{selectedName}</span>
                    <Icon name="chevron-down" size={16} className="shrink-0" />
                  </button>
                )}
                {(!compact || !selectedName) && state.mode !== 'cutaway' && state.mode !== 'wiring' && (
                  <p
                    className={`t-small rounded-lg px-3 py-2 transition-opacity duration-500 ${night ? 'bg-ink/70 text-paper' : 'bg-white/75 text-ink'} ${
                      (interacted && !wheelHint) || !ready ? 'opacity-0' : 'opacity-100'
                    }`}
                    aria-hidden={interacted && !wheelHint}
                  >
                    {wheelHint ? 'Click the model first, then scroll to zoom.' : compact ? 'Drag to rotate, pinch to zoom, tap a part.' : 'Drag to rotate. Click any part to inspect it.'}
                  </p>
                )}
              </div>
              <div className="pointer-events-auto flex shrink-0 gap-1.5">
                <button type="button" className="icon-btn" onClick={() => scene.current?.zoom(1)} aria-label="Zoom in">
                  <Icon name="plus" />
                </button>
                <button type="button" className="icon-btn" onClick={() => scene.current?.zoom(-1)} aria-label="Zoom out">
                  <Icon name="minus" />
                </button>
                <button type="button" className="icon-btn" onClick={() => scene.current?.reset()} aria-label="Reset camera">
                  <Icon name="reset" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ================================ Panel ================================ */}
      <aside
        aria-label="Inspector and component inventory"
        className="border-t border-white/8 bg-navy-950 pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:min-h-0 lg:overflow-y-auto lg:border-l lg:border-t-0"
      >
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 px-5 pt-6 md:px-8 lg:px-6 lg:pt-7">
          <header>
            <h1 className="t-h2 text-paper">Explore the Buoy</h1>
            <p className="t-small mt-2 text-mist">
              Engineering studio for the proposed design. {activeMode.hint}. Concept dimensions
              approximately 80 mm × 180 mm.
            </p>
          </header>

          {compact && webgl && state.mode === 'cutaway' && <div className="panel p-3">{cutControl}</div>}
          {compact && webgl && state.mode === 'wiring' && (
            <div className="panel p-3">
              <p className="t-label pb-2 text-fog">Wiring legend: tap to show or hide</p>
              {wiringControl}
            </div>
          )}

          <div ref={inspectorRef} className="scroll-mt-20">
            <Inspector
              selected={state.selected}
              mode={state.mode}
              onClear={() => update({ selected: null })}
              onShowWiring={() => setMode('wiring')}
            />
          </div>

          <Inventory selected={state.selected} onSelect={selectInventory} />

          <p className="t-small text-fog">
            This is a visual concept of a proposed design. Dimensions are preliminary, the
            internal layout has not been checked against real component measurements, and the
            wiring is not an electrical schematic.
          </p>
        </div>
      </aside>
    </div>
  )
}

function StageLoading({ night }: { night: boolean }) {
  return (
    <div role="status" className={`absolute inset-0 flex items-center justify-center gap-3 ${night ? 'text-mist' : 'text-slate'}`}>
      <svg className="spinner h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="t-label">Loading engineering model…</span>
    </div>
  )
}
