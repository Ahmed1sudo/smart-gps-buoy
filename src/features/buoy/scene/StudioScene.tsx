import { useEffect, useImperativeHandle, useMemo, useRef, type ComponentRef, type Ref } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { MM } from '../model/dimensions'
import { INVENTORY_BY_ID, type MeshId } from '../model/parts'
import { WIRE_BY_ID } from '../model/wiring'
import { createAnim, stateBounds, type AnimState } from './animation'
import BuoyAssembly from './BuoyAssembly'
import { BankContext, MaterialBank } from './materialBank'
import type { LightMode, Quality, StudioState } from './studioTypes'

type Controls = ComponentRef<typeof OrbitControls>

export interface StudioHandle {
  reset: () => void
  zoom: (dir: 1 | -1) => void
  rotate: (azimuth: number, polar: number) => void
}

export interface StudioSceneProps {
  state: StudioState
  q: Quality
  reducedMotion: boolean
  hovered: MeshId | string | null
  onPickPart: (id: MeshId) => void
  onPickWire: (id: string) => void
  onHover: (id: MeshId | string | null) => void
  onReady?: () => void
  handleRef?: Ref<StudioHandle>
  /** Small screens get a wider default framing margin. */
  compact?: boolean
}

const FOV = 30
const DEFAULT_DIR = new THREE.Vector3(0.78, 0.36, 1).normalize()
const Y_OFFSET = -90 // the assembly is centred vertically in the scene

/* ===================================================================== */
/* Camera rig                                                             */
/* ===================================================================== */
function CameraRig({
  state,
  anim,
  registry,
  reducedMotion,
  handleRef,
  sectionPlane,
  compact,
}: {
  state: StudioState
  anim: React.RefObject<AnimState>
  registry: Map<MeshId, THREE.Object3D>
  reducedMotion: boolean
  handleRef?: Ref<StudioHandle>
  sectionPlane: THREE.Plane
  compact?: boolean
}) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const controls = useRef<Controls>(null)
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null)
  const aspect = size.width / Math.max(1, size.height)
  const exploded = state.mode === 'exploded'
  const open = state.open && !exploded

  const fit = (box: { minX: number; maxX: number; minY: number; maxY: number }, margin = 1.04) => {
    const h = (box.maxY - box.minY) * MM
    const w = (box.maxX - box.minX) * MM
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const byH = h / 2 / t
    const byW = w / 2 / (t * aspect)
    const target = new THREE.Vector3(((box.minX + box.maxX) / 2) * MM, ((box.minY + box.maxY) / 2 + Y_OFFSET) * MM, 0)
    return { target, dist: Math.max(byH, byW) * margin * (compact ? 1.22 : 1) + 4 * MM * 10 }
  }

  const go = (target: THREE.Vector3, dist: number, dir?: THREE.Vector3) => {
    const c = controls.current
    if (!c) return
    const d = (dir ?? camera.position.clone().sub(c.target)).normalize()
    goal.current = { target, pos: target.clone().add(d.multiplyScalar(dist)) }
    c.maxDistance = Math.max(dist * 2.4, 40)
    if (reducedMotion) {
      camera.position.copy(goal.current.pos)
      c.target.copy(goal.current.target)
      goal.current = null
      c.update()
    }
    invalidate()
  }

  const frameAll = (dir?: THREE.Vector3) => {
    const { target, dist } = fit(stateBounds(exploded, open))
    go(target, dist, dir)
  }

  const focusSelection = () => {
    const sel = state.selected
    if (!sel) return frameAll()
    const box = new THREE.Box3()
    if (sel.type === 'part') {
      const item = INVENTORY_BY_ID[sel.id]
      if (!Array.isArray(item.meshes)) return frameAll()
      for (const id of item.meshes) {
        const obj = registry.get(id)
        if (obj) box.expandByObject(obj)
      }
    } else {
      const w = WIRE_BY_ID[sel.id]
      for (const p of w.points) {
        const obj = registry.get(p.at)
        const v = new THREE.Vector3(p.p[0] * MM, p.p[1] * MM, p.p[2] * MM)
        if (obj) v.applyMatrix4(obj.matrixWorld)
        box.expandByPoint(v)
      }
    }
    if (box.isEmpty()) return frameAll()
    const s = box.getSize(new THREE.Vector3())
    const c = box.getCenter(new THREE.Vector3())
    const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
    const radius = Math.max(s.length() / 2, 3.6)
    const dist = Math.max(radius / t / Math.min(1, aspect) * 1.25, 9)
    go(c, dist)
  }

  // Test hook: ?debug exposes the camera for automated checks
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has('debug')) {
      ;(window as unknown as Record<string, unknown>).__studio = { camera, controls: controls.current, anim: anim.current }
    }
  }, [camera, anim])

  // Initial camera placement
  useEffect(() => {
    const { target, dist } = fit(stateBounds(false, false))
    camera.position.copy(target.clone().add(DEFAULT_DIR.clone().multiplyScalar(dist)))
    controls.current?.target.copy(target)
    controls.current?.update()
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Re-frame when the view changes or the viewport is resized
  useEffect(() => {
    if (state.selected) return
    frameAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exploded, open, aspect])

  // Focus on the selected component once parts have settled
  const pendingFocus = useRef(false)
  useEffect(() => {
    pendingFocus.current = true
    invalidate()
  }, [state.selected, invalidate])

  // Point the section plane at the viewer when cutaway starts
  useEffect(() => {
    if (state.mode !== 'cutaway' || !controls.current) return
    const d = camera.position.clone().sub(controls.current.target)
    d.y = 0
    if (d.lengthSq() < 1e-6) d.set(0, 0, 1)
    d.normalize()
    sectionPlane.normal.copy(d).negate()
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.mode])

  useImperativeHandle(handleRef, () => ({
    reset: () => {
      const { target, dist } = fit(stateBounds(exploded, open))
      go(target, dist, DEFAULT_DIR.clone())
    },
    zoom: (dir) => {
      const c = controls.current
      if (!c) return
      const off = camera.position.clone().sub(c.target)
      const next = THREE.MathUtils.clamp(off.length() * (dir === 1 ? 0.8 : 1.25), c.minDistance, c.maxDistance)
      go(c.target.clone(), next, off)
    },
    rotate: (az, pol) => {
      const c = controls.current
      if (!c) return
      const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(c.target))
      s.theta += az
      s.phi = THREE.MathUtils.clamp(s.phi + pol, 0.15, Math.PI - 0.15)
      const dir = new THREE.Vector3().setFromSpherical(s)
      go(c.target.clone(), dir.length(), dir)
    },
  }))

  useFrame((_, delta) => {
    const c = controls.current
    if (!c) return
    if (pendingFocus.current && anim.current && !anim.current.moving) {
      pendingFocus.current = false
      if (state.selected) focusSelection()
      else frameAll()
    }
    const g = goal.current
    if (!g) return
    const k = 1 - Math.exp(-delta * 5)
    camera.position.lerp(g.pos, k)
    c.target.lerp(g.target, k)
    c.update()
    if (camera.position.distanceTo(g.pos) < 0.01 && c.target.distanceTo(g.target) < 0.01) goal.current = null
    invalidate()
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping={!reducedMotion}
      dampingFactor={0.08}
      rotateSpeed={0.7}
      zoomSpeed={0.8}
      minDistance={6}
      maxDistance={140}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI - 0.12}
      onStart={() => {
        goal.current = null
      }}
    />
  )
}

/* ===================================================================== */
/* Lighting                                                               */
/* ===================================================================== */
function StudioLights({ light, q }: { light: LightMode; q: Quality }) {
  const night = light === 'night'
  return (
    <>
      <hemisphereLight args={[night ? '#3a5a82' : '#ffffff', night ? '#05080d' : '#b9b4aa', night ? 0.55 : 0.55]} />
      {/* key */}
      <directionalLight position={night ? [-6, 10, -8] : [8, 14, 9]} intensity={night ? 0.7 : 2.2} color={night ? '#9db9ff' : '#fffaf0'} />
      {/* fill — keeps the housing readable at night */}
      <directionalLight position={[-9, 3, 10]} intensity={night ? 0.55 : 0.55} color={night ? '#7f9fd2' : '#e8f0ff'} />
      {/* rim */}
      <directionalLight position={[0, 6, -14]} intensity={night ? 0.9 : 0.9} color={night ? '#7fb2ff' : '#ffffff'} />
      <Environment resolution={q === 'high' ? 256 : 128} frames={1} environmentIntensity={night ? 0.22 : 0.95}>
        {/* large overhead softbox */}
        <Lightformer form="rect" intensity={night ? 0.6 : 2.4} color={night ? '#6d8fc9' : '#ffffff'} position={[0, 12, 2]} rotation-x={Math.PI / 2} scale={[14, 10, 1]} />
        {/* side strip lights */}
        <Lightformer form="rect" intensity={night ? 0.4 : 3} color="#ffffff" position={[-10, 2, 4]} rotation-y={Math.PI / 2} scale={[2, 16, 1]} />
        <Lightformer form="rect" intensity={night ? 0.8 : 2} color={night ? '#5d86d6' : '#f3f6ff'} position={[10, 1, -2]} rotation-y={-Math.PI / 2} scale={[2, 16, 1]} />
        {/* back panel */}
        <Lightformer form="rect" intensity={night ? 0.25 : 0.9} color={night ? '#173054' : '#dfe6ee'} position={[0, 4, -12]} scale={[20, 10, 1]} />
        {/* warm floor bounce */}
        <Lightformer form="rect" intensity={night ? 0.05 : 0.5} color="#f1e7d2" position={[0, -8, 0]} rotation-x={-Math.PI / 2} scale={[20, 20, 1]} />
      </Environment>
    </>
  )
}

/** Soft contact shadow that follows the lowest part of the model. */
function Floor({ anim, light, q }: { anim: React.RefObject<AnimState>; light: LightMode; q: Quality }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!g.current || !anim.current) return
    const low = -118 * anim.current.explode
    g.current.position.y = (low + Y_OFFSET - 4) * MM
  })
  return (
    <group ref={g}>
      <ContactShadows
        opacity={light === 'night' ? 0.35 : 0.42}
        scale={34}
        blur={2.6}
        far={18}
        resolution={q === 'high' ? 512 : 256}
        color={light === 'night' ? '#000000' : '#1c2733'}
      />
    </group>
  )
}

/* ===================================================================== */
/* Canvas                                                                 */
/* ===================================================================== */
export default function StudioScene(props: StudioSceneProps) {
  const { state, q, reducedMotion, hovered, onReady, handleRef, compact } = props
  const bank = useMemo(() => new MaterialBank(), [])
  const anim = useRef<AnimState>(createAnim())
  const registry = useMemo(() => new Map<MeshId, THREE.Object3D>(), [])
  const sectionPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(-0.6, 0, -0.8).normalize(), 0), [])
  const down = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => () => bank.dispose(), [bank])

  return (
    <Canvas
      frameloop="demand"
      dpr={q === 'high' ? [1, 2] : [1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', localClippingEnabled: true }}
      camera={{ fov: FOV, near: 0.5, far: 400, position: [20, 8, 26] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping
        gl.toneMappingExposure = 1.0
        gl.localClippingEnabled = true
        onReady?.()
      }}
      onPointerDown={(e) => {
        down.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerMissed={(e) => {
        const d = down.current
        if (e.type !== 'click' || !d) return
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) props.onPickPart('__none__' as MeshId)
      }}
      aria-hidden="true"
    >
      <BankContext.Provider value={bank}>
        <StudioLights light={state.light} q={q} />
        <BuoyAssembly
          q={q}
          mode={state.mode}
          light={state.light}
          open={state.open}
          cut={state.cut}
          flow={state.flow}
          hiddenKinds={state.hiddenKinds}
          selected={state.selected}
          hovered={hovered}
          reducedMotion={reducedMotion}
          anim={anim}
          registry={registry}
          onPickPart={props.onPickPart}
          onPickWire={props.onPickWire}
          onHover={props.onHover}
          sectionPlane={sectionPlane}
        />
        <Floor anim={anim} light={state.light} q={q} />
        <CameraRig
          state={state}
          anim={anim}
          registry={registry}
          reducedMotion={reducedMotion}
          handleRef={handleRef}
          sectionPlane={sectionPlane}
          compact={compact}
        />
      </BankContext.Provider>
    </Canvas>
  )
}
