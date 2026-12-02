import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { MM } from '../model/dimensions'
import { INVENTORY_BY_ID, MESHES, type MeshId } from '../model/parts'
import type { WireKind } from '../model/wiring'
import {
  AttachmentRing,
  Bezel,
  BodySeal,
  Dome,
  DomeSeal,
  GnssAntenna,
  InternalFrame,
  LedDiffuser,
  LowerHousing,
  MountBracket,
  SolarPanel,
  UpperHousing,
} from '../geometry/Mechanical'
import {
  Battery,
  Bms,
  CellModule,
  ChargeController,
  Esp32Module,
  LedPcb,
  LteAntenna,
  MainBoard,
  PowerBoard,
  Regulator,
  SimHolder,
} from '../geometry/Electronics'
import Wiring from '../geometry/Wiring'
import { ledGlowTexture } from '../geometry/textures'
import type { AnimState } from './animation'
import { useBank } from './materialBank'
import PartGroup, { type PartEvents } from './PartGroup'
import { GHOSTED_IN_WIRING, SECTIONED, type LightMode, type Quality, type Selection, type ViewMode } from './studioTypes'

export interface AssemblyProps {
  q: Quality
  mode: ViewMode
  light: LightMode
  open: boolean
  cut: number
  flow: boolean
  hiddenKinds: WireKind[]
  selected: Selection
  hovered: MeshId | string | null
  reducedMotion: boolean
  anim: React.RefObject<AnimState>
  registry: Map<MeshId, THREE.Object3D>
  onPickPart: (id: MeshId) => void
  onPickWire: (id: string) => void
  onHover: (id: MeshId | string | null) => void
  /** Section plane, shared with the camera rig so it can face the viewer. */
  sectionPlane: THREE.Plane
}

const HIGHLIGHT = new THREE.Color('#4aa8ff')

/** Selected meshes for the current selection. */
function selectedMeshes(sel: Selection): Set<string> {
  const s = new Set<string>()
  if (!sel || sel.type !== 'part') return s
  const item = INVENTORY_BY_ID[sel.id]
  if (item.meshes === 'cables') s.add('cables')
  else if (item.meshes === 'connectors') s.add('connectors')
  else item.meshes.forEach((m) => s.add(m))
  return s
}

export default function BuoyAssembly(props: AssemblyProps) {
  const { q, mode, light, open, cut, flow, hiddenKinds, selected, hovered, reducedMotion, anim, registry, sectionPlane } = props
  const bank = useBank()
  const invalidate = useThree((s) => s.invalidate)
  const root = useRef<THREE.Group>(null)
  const callbacks = useRef(props)
  callbacks.current = props

  const glow = useMemo(() => ledGlowTexture(), [])
  const ledMaterial = useMemo(
    () =>
      bank.get('led-pcb', 'led', () =>
        new THREE.MeshStandardMaterial({ color: '#f5e7a8', emissive: new THREE.Color('#fff2d6'), emissiveIntensity: 0, roughness: 0.4 }),
      ),
    [bank],
  )

  const sel = useMemo(() => selectedMeshes(selected), [selected])
  const wiring = mode === 'wiring'
  const cutting = mode === 'cutaway'

  /* ----------------------- Animation targets ----------------------- */
  useEffect(() => {
    const a = anim.current
    if (!a) return
    a.explodeTarget = mode === 'exploded' ? 1 : 0
    a.openTarget = open && mode !== 'exploded' ? 1 : 0
    if (reducedMotion) {
      a.explode = a.explodeTarget
      a.open = a.openTarget
    }
    a.moving = true
    invalidate()
  }, [mode, open, reducedMotion, anim, invalidate])

  useFrame((_, delta) => {
    const a = anim.current
    if (!a) return
    const step = (v: number, t: number, speed: number) => {
      const d = t - v
      if (Math.abs(d) < 0.0008) return t
      return v + Math.sign(d) * Math.min(Math.abs(d), speed * delta)
    }
    const e = step(a.explode, a.explodeTarget, 0.75)
    const o = step(a.open, a.openTarget, 0.55)
    const wasMoving = a.moving
    a.moving = e !== a.explode || o !== a.open
    a.explode = e
    a.open = o
    if (a.moving || wasMoving) invalidate()
  }, -2)

  /* ----------------------- Section plane --------------------------- */
  useEffect(() => {
    const R = 41
    // cut = 0: the plane just touches the surface; cut = 1: well past the axis
    sectionPlane.constant = (R - cut * R * 1.35) * MM
    invalidate()
  }, [cut, sectionPlane, invalidate])

  /* ----------------------- Visual states --------------------------- */
  useEffect(() => {
    const night = light === 'night'
    const hasSel = selected !== null
    for (const [part, entries] of bank.byPart) {
      const isSelected = sel.has(part)
      let opacity = 1
      if (wiring && (GHOSTED_IN_WIRING as string[]).includes(part)) opacity = 0.07
      if (hasSel && !isSelected && part !== 'cables') {
        opacity = Math.min(opacity, wiring ? 0.07 : 0.13)
      }
      const clip = cutting && (SECTIONED as string[]).includes(part)
      const isHover = hovered === part && !isSelected
      for (const entry of entries) {
        const m = entry.material as THREE.MeshStandardMaterial
        if (part === 'cables') continue // handled by Wiring
        const finalOpacity = entry.baseOpacity * opacity
        const transparent = entry.baseTransparent || finalOpacity < 0.999
        if (m.transparent !== transparent) {
          m.transparent = transparent
          m.needsUpdate = true
        }
        m.opacity = finalOpacity
        m.depthWrite = finalOpacity < 0.999 ? false : entry.baseDepthWrite
        const planes = clip ? [sectionPlane] : []
        if ((m.clippingPlanes?.length ?? 0) !== planes.length) {
          m.clippingPlanes = planes
          m.needsUpdate = true
        }
        if (m.emissive && entry.baseEmissive) {
          if (isSelected) {
            m.emissive.copy(HIGHLIGHT)
            m.emissiveIntensity = 0.28
          } else if (isHover) {
            m.emissive.copy(HIGHLIGHT)
            m.emissiveIntensity = 0.12
          } else {
            m.emissive.copy(entry.baseEmissive)
            m.emissiveIntensity = entry.baseEmissiveIntensity ?? 0
          }
        }
      }
    }
    // LEDs and diffuser glow at night
    ledMaterial.emissiveIntensity = night ? 3.2 : 0
    ledMaterial.toneMapped = !night
    const diffuser = bank.byPart.get('led-diffuser')?.[0]?.material as THREE.MeshPhysicalMaterial | undefined
    if (diffuser && !sel.has('led-diffuser')) {
      diffuser.emissive.set('#fff1d2')
      diffuser.emissiveIntensity = night ? 2.4 : 0
    }
    invalidate()
  }, [bank, sel, selected, wiring, cutting, light, hovered, sectionPlane, ledMaterial, invalidate])

  /* ----------------------- Picking rules --------------------------- */
  const events = useMemo<PartEvents>(
    () => ({
      canPick: (id, point) => {
        const p = callbacks.current
        if (p.mode === 'wiring' && (GHOSTED_IN_WIRING as string[]).includes(id)) return false
        if (p.selected && !selectedMeshes(p.selected).has(id) && p.selected.type === 'part') {
          // dimmed parts still accept clicks, except see-through shells
          if ((GHOSTED_IN_WIRING as string[]).includes(id) && id !== 'mount-bracket' && id !== 'attachment-ring') return false
        }
        if (p.mode === 'cutaway' && (SECTIONED as string[]).includes(id)) {
          if (p.sectionPlane.distanceToPoint(point) < 0) return false
        }
        return true
      },
      onPick: (id) => callbacks.current.onPickPart(id),
      onHover: (id) => {
        if (callbacks.current.hovered !== id) callbacks.current.onHover(id)
      },
    }),
    [],
  )

  const parts: Record<MeshId, React.ReactNode> = {
    dome: <Dome q={q} />,
    'dome-seal': <DomeSeal />,
    bezel: <Bezel q={q} />,
    'solar-panel': <SolarPanel q={q} />,
    'gnss-antenna': <GnssAntenna />,
    'led-diffuser': <LedDiffuser q={q} glow={glow} />,
    'upper-housing': <UpperHousing q={q} />,
    'led-pcb': <LedPcb q={q} ledMaterial={ledMaterial} />,
    'lte-antenna': <LteAntenna />,
    'main-board': <MainBoard />,
    esp32: <Esp32Module />,
    'cell-module': <CellModule />,
    sim: <SimHolder />,
    'internal-frame': <InternalFrame q={q} />,
    'power-board': <PowerBoard />,
    'charge-controller': <ChargeController />,
    regulator: <Regulator />,
    'body-seal': <BodySeal q={q} />,
    bms: <Bms />,
    battery: <Battery q={q} />,
    'lower-housing': <LowerHousing q={q} />,
    'mount-bracket': <MountBracket />,
    'attachment-ring': <AttachmentRing />,
  }

  const night = light === 'night'

  return (
    <group ref={root} position={[0, -90 * MM, 0]}>
      {MESHES.map((m) => (
        <PartGroup key={m.id} id={m.id} anim={anim} registry={registry} events={events}>
          {parts[m.id]}
        </PartGroup>
      ))}
      <Wiring
        q={q}
        anim={anim}
        registry={registry}
        root={root}
        wiringMode={wiring}
        flow={flow}
        reducedMotion={reducedMotion}
        hiddenKinds={hiddenKinds}
        selectedWire={selected?.type === 'wire' ? selected.id : null}
        dimmed={selected?.type === 'part' && !sel.has('cables')}
        onSelectWire={(id) => callbacks.current.onPickWire(id)}
        onHoverWire={(id) => {
          if (callbacks.current.hovered !== id) callbacks.current.onHover(id)
        }}
      />
      {night && <LedLights anim={anim} registry={registry} />}
    </group>
  )
}

/** Point lights that travel with the LED ring at night. */
function LedLights({ anim, registry }: { anim: React.RefObject<AnimState>; registry: Map<MeshId, THREE.Object3D> }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    const led = registry.get('led-pcb')
    if (!g.current || !led || !anim.current) return
    led.getWorldPosition(g.current.position)
    g.current.parent?.worldToLocal(g.current.position)
  })
  const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]
  return (
    <group ref={g}>
      {angles.map((a) => (
        <pointLight
          key={a}
          position={[Math.cos(a) * 55 * MM, 140.5 * MM, Math.sin(a) * 55 * MM]}
          color="#ffe9c4"
          intensity={1.4}
          distance={220 * MM}
          decay={2}
        />
      ))}
    </group>
  )
}
