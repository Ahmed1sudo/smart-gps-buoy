import { useEffect, useImperativeHandle, useRef, type ComponentRef, type Ref } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import BuoyModel from './BuoyModel'
import type { BuoyPartId, LightMode, ViewMode } from './buoyParts'

type OrbitControlsImpl = ComponentRef<typeof OrbitControls>

export interface BuoySceneHandle {
  resetView: () => void
  zoom: (direction: 1 | -1) => void
  /** Rotate by the given angles in radians (keyboard control). */
  rotate: (azimuth: number, polar: number) => void
}

interface BuoySceneProps {
  mode: ViewMode
  light: LightMode
  selected: BuoyPartId | null
  onSelect: (id: BuoyPartId | null) => void
  reducedMotion: boolean
  onReady?: () => void
  handleRef?: Ref<BuoySceneHandle>
}

const FOV = 34
const DEFAULT_DIR = new THREE.Vector3(1, 0.42, 1.3).normalize()

/** Model bounds (height, width, vertical centre) for each view. */
const BOUNDS: Record<ViewMode, { h: number; w: number; cy: number }> = {
  assembled: { h: 3.4, w: 2.5, cy: -0.25 },
  exploded: { h: 6.0, w: 2.5, cy: 0.22 },
}

/** Distance at which the whole model fits the viewport, with some breathing room. */
function fitDistance(mode: ViewMode, aspect: number) {
  const { h, w } = BOUNDS[mode]
  const t = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
  const byHeight = h / 2 / t
  const byWidth = w / 2 / (t * aspect)
  return Math.max(byHeight, byWidth) * 1.22 + 1.5
}

interface RigProps {
  mode: ViewMode
  reducedMotion: boolean
  handleRef?: Ref<BuoySceneHandle>
}

/**
 * Frames the model whenever the view mode or viewport changes, and powers
 * the Reset and zoom buttons. Animations stop as soon as the user drags.
 */
function CameraRig({ mode, reducedMotion, handleRef }: RigProps) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const controls = useRef<OrbitControlsImpl>(null)
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null)
  const aspect = size.width / Math.max(size.height, 1)

  const frame = (dir?: THREE.Vector3) => {
    const c = controls.current
    if (!c) return
    const d = dir ?? camera.position.clone().sub(c.target).normalize()
    const target = new THREE.Vector3(0, BOUNDS[mode].cy, 0)
    const dist = fitDistance(mode, aspect)
    c.maxDistance = Math.max(dist * 1.9, 9)
    goal.current = { target, pos: target.clone().add(d.multiplyScalar(dist)) }
    if (reducedMotion) {
      camera.position.copy(goal.current.pos)
      c.target.copy(goal.current.target)
      goal.current = null
      c.update()
    }
    invalidate()
  }

  // Initial placement, mode changes and resizes
  useEffect(() => {
    frame(controls.current ? undefined : DEFAULT_DIR.clone())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, aspect])

  useEffect(() => {
    const target = new THREE.Vector3(0, BOUNDS[mode].cy, 0)
    camera.position.copy(target.clone().add(DEFAULT_DIR.clone().multiplyScalar(fitDistance(mode, aspect))))
    controls.current?.target.copy(target)
    controls.current?.update()
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useImperativeHandle(handleRef, () => ({
    resetView: () => frame(DEFAULT_DIR.clone()),
    zoom: (direction) => {
      const c = controls.current
      if (!c) return
      const offset = camera.position.clone().sub(c.target)
      const next = THREE.MathUtils.clamp(
        offset.length() * (direction === 1 ? 0.8 : 1.25),
        c.minDistance,
        c.maxDistance,
      )
      goal.current = { target: c.target.clone(), pos: c.target.clone().add(offset.setLength(next)) }
      if (reducedMotion) {
        camera.position.copy(goal.current.pos)
        goal.current = null
        c.update()
      }
      invalidate()
    },
    rotate: (azimuth, polar) => {
      const c = controls.current
      if (!c) return
      const offset = camera.position.clone().sub(c.target)
      const s = new THREE.Spherical().setFromVector3(offset)
      s.theta += azimuth
      s.phi = THREE.MathUtils.clamp(s.phi + polar, c.minPolarAngle, c.maxPolarAngle)
      goal.current = {
        target: c.target.clone(),
        pos: c.target.clone().add(new THREE.Vector3().setFromSpherical(s)),
      }
      if (reducedMotion) {
        camera.position.copy(goal.current.pos)
        goal.current = null
        c.update()
      }
      invalidate()
    },
  }))

  useFrame((_, delta) => {
    const g = goal.current
    const c = controls.current
    if (!g || !c) return
    const k = 1 - Math.exp(-delta * 6)
    camera.position.lerp(g.pos, k)
    c.target.lerp(g.target, k)
    c.update()
    if (camera.position.distanceTo(g.pos) < 0.002 && c.target.distanceTo(g.target) < 0.002) {
      goal.current = null
    }
    invalidate()
  })

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping={!reducedMotion}
      dampingFactor={0.09}
      rotateSpeed={0.75}
      zoomSpeed={0.7}
      minDistance={2.6}
      maxDistance={14}
      minPolarAngle={0.12}
      maxPolarAngle={Math.PI - 0.25}
      onStart={() => {
        goal.current = null
      }}
    />
  )
}

function Lighting({ light }: { light: LightMode }) {
  const night = light === 'night'
  return (
    <>
      <hemisphereLight
        args={[night ? '#20435a' : '#e6f3f5', night ? '#02121c' : '#3e6b72', night ? 0.35 : 1.05]}
      />
      <directionalLight
        position={night ? [-3, 5, -2] : [4, 6, 3]}
        intensity={night ? 0.45 : 2.3}
        color={night ? '#8fb3d9' : '#fff6e5'}
      />
      <directionalLight position={[-4, 2, -3]} intensity={night ? 0.1 : 0.6} color="#bfe3ff" />
      <Environment resolution={128} frames={1} environmentIntensity={night ? 0.12 : 0.85}>
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[3, 4, 2]} scale={[4, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#bfe9ef" position={[-4, 2, -1]} scale={[3, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.8} color="#ffe9b0" position={[0, 5, -4]} scale={2} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.6} color="#2f8794" position={[0, -4, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
      </Environment>
    </>
  )
}

/** The WebGL canvas. Loaded lazily so Three.js never blocks the rest of the site. */
export default function BuoyScene({
  mode,
  light,
  selected,
  onSelect,
  reducedMotion,
  onReady,
  handleRef,
}: BuoySceneProps) {
  const down = useRef<{ x: number; y: number } | null>(null)
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: FOV, near: 0.1, far: 60, position: [4, 1.6, 5] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        onReady?.()
      }}
      onPointerDown={(e) => {
        down.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerMissed={(e) => {
        // A plain click on empty space clears the selection (not the end of a drag)
        const d = down.current
        if (e.type !== 'click' || !d) return
        if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) onSelect(null)
      }}
      aria-hidden="true"
    >
      <Lighting light={light} />
      <BuoyModel
        mode={mode}
        light={light}
        selected={selected}
        onSelect={onSelect}
        reducedMotion={reducedMotion}
      />
      <CameraRig mode={mode} reducedMotion={reducedMotion} handleRef={handleRef} />
    </Canvas>
  )
}
