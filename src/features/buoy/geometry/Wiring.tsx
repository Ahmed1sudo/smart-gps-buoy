import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { MM } from '../model/dimensions'
import type { MeshId } from '../model/parts'
import { WIRES, WIRE_COLOR, WIRE_NATURAL, type Wire, type WireKind } from '../model/wiring'
import type { AnimState } from '../scene/animation'
import { useBank } from '../scene/materialBank'
import type { Quality } from '../scene/studioTypes'
import { flowTexture } from './textures'

interface WiringProps {
  q: Quality
  anim: React.RefObject<AnimState>
  registry: Map<MeshId, THREE.Object3D>
  root: React.RefObject<THREE.Group | null>
  wiringMode: boolean
  flow: boolean
  reducedMotion: boolean
  hiddenKinds: WireKind[]
  selectedWire: string | null
  /** Another part or wire is selected: dim the cables. */
  dimmed: boolean
  onSelectWire: (id: string) => void
  onHoverWire: (id: string | null) => void
}

const RADIUS: Record<WireKind, number> = { power: 0.72, ground: 0.72, data: 0.55, rf: 0.6 }

interface WireRuntime {
  wire: Wire
  mesh: THREE.Mesh
  flowMesh: THREE.Mesh
  hitMesh: THREE.Mesh
  material: THREE.MeshStandardMaterial
  flowMaterial: THREE.MeshBasicMaterial
}

const tmp = new THREE.Vector3()
const inv = new THREE.Matrix4()

/**
 * Cables are rebuilt as tubes whenever their anchor parts move, so they
 * stretch naturally in Exploded View and when the housing is opened.
 */
export default function Wiring(props: WiringProps) {
  const { q, anim, registry, root, wiringMode, flow, reducedMotion, hiddenKinds, selectedWire, dimmed } = props
  const bank = useBank()
  const invalidate = useThree((s) => s.invalidate)
  const group = useRef<THREE.Group>(null)
  const needsBuild = useRef(true)
  const interactive = useRef(wiringMode)
  interactive.current = wiringMode
  const handlers = useRef(props)
  handlers.current = props

  const runtimes = useMemo<WireRuntime[]>(() => {
    const flowTex = flowTexture()
    return WIRES.map((wire) => {
      const material = bank.get('cables', wire.id, () =>
        new THREE.MeshStandardMaterial({ color: WIRE_NATURAL[wire.kind], roughness: wire.kind === 'rf' ? 0.35 : 0.45, metalness: wire.kind === 'rf' ? 0.4 : 0 }),
      )
      const flowMaterial = new THREE.MeshBasicMaterial({
        color: WIRE_COLOR[wire.kind],
        map: flowTex.clone(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      })
      flowMaterial.map!.repeat.set(wire.onBoard ? 1 : 2.5, 1)
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), material)
      const flowMesh = new THREE.Mesh(new THREE.BufferGeometry(), flowMaterial)
      flowMesh.renderOrder = 5
      flowMesh.raycast = () => {}
      mesh.raycast = () => {}
      const hitMesh = new THREE.Mesh(
        new THREE.BufferGeometry(),
        new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 }),
      )
      hitMesh.userData.wireId = wire.id
      hitMesh.raycast = function (raycaster, intersects) {
        if (!interactive.current || !hitMesh.visible) return
        THREE.Mesh.prototype.raycast.call(this, raycaster, intersects)
      }
      return { wire, mesh, flowMesh, hitMesh, material, flowMaterial }
    })
  }, [bank])

  // Attach meshes to the scene graph
  useEffect(() => {
    const g = group.current
    if (!g) return
    for (const r of runtimes) g.add(r.mesh, r.flowMesh, r.hitMesh)
    if (new URLSearchParams(window.location.search).has('debug')) {
      // test hook: lets automated checks find a cable on screen
      ;(window as unknown as Record<string, unknown>).__wires = Object.fromEntries(runtimes.map((r) => [r.wire.id, r.hitMesh]))
    }
    needsBuild.current = true
    invalidate()
    return () => {
      for (const r of runtimes) {
        g.remove(r.mesh, r.flowMesh, r.hitMesh)
        r.mesh.geometry.dispose()
        r.flowMesh.geometry.dispose()
        r.hitMesh.geometry.dispose()
        r.flowMaterial.map?.dispose()
        r.flowMaterial.dispose()
        ;(r.hitMesh.material as THREE.Material).dispose()
      }
    }
  }, [runtimes, invalidate])

  // Colours, visibility and emphasis
  useEffect(() => {
    for (const r of runtimes) {
      const { wire } = r
      const hidden = wiringMode && hiddenKinds.includes(wire.kind)
      const show = !hidden && (wiringMode || !wire.onBoard)
      r.mesh.visible = show
      r.hitMesh.visible = show && wiringMode
      const selected = selectedWire === wire.id
      const fade = wiringMode && selectedWire !== null && !selected
      r.material.color.set(wiringMode ? WIRE_COLOR[wire.kind] : WIRE_NATURAL[wire.kind])
      r.material.emissive.set(wiringMode ? WIRE_COLOR[wire.kind] : '#000000')
      r.material.emissiveIntensity = wiringMode ? (selected ? 1.6 : fade ? 0.08 : 0.55) : 0
      const dim = fade || (!wiringMode && dimmed)
      r.material.transparent = dim
      r.material.opacity = dim ? 0.18 : 1
      r.material.depthWrite = !dim
      r.material.needsUpdate = true
      r.flowMesh.visible = show && wiringMode && flow && !fade
    }
    invalidate()
  }, [runtimes, wiringMode, hiddenKinds, selectedWire, dimmed, flow, invalidate])

  useFrame((_, delta) => {
    const a = anim.current
    const g = group.current
    if (!a || !g || !root.current) return
    if (needsBuild.current || a.moving) {
      root.current.updateMatrixWorld()
      inv.copy(root.current.matrixWorld).invert()
      for (const r of runtimes) {
        const pts = r.wire.points.map(({ at, p }) => {
          const obj = registry.get(at)
          tmp.set(p[0] * MM, p[1] * MM, p[2] * MM)
          if (obj) tmp.applyMatrix4(obj.matrixWorld).applyMatrix4(inv)
          return tmp.clone()
        })
        const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
        const n = q === 'high' ? 72 : 40
        const radius = RADIUS[r.wire.kind] * MM * (r.wire.onBoard ? 0.6 : 1)
        r.mesh.geometry.dispose()
        r.mesh.geometry = new THREE.TubeGeometry(curve, n, radius, 8, false)
        r.flowMesh.geometry.dispose()
        r.flowMesh.geometry = new THREE.TubeGeometry(curve, n, radius * 1.9, 8, false)
        r.hitMesh.geometry.dispose()
        r.hitMesh.geometry = new THREE.TubeGeometry(curve, Math.round(n / 2), Math.max(radius * 3.2, 0.25), 6, false)
      }
      needsBuild.current = false
    }
    // Signal flow animation
    if (wiringMode && flow && !reducedMotion) {
      for (const r of runtimes) {
        if (!r.flowMesh.visible || !r.flowMaterial.map) continue
        const dir = r.wire.flow === 1 ? -1 : 0
        const speed = r.wire.kind === 'data' ? 0.9 : r.wire.kind === 'rf' ? 0.7 : 0.45
        if (dir) r.flowMaterial.map.offset.x += dir * speed * delta
        else r.flowMaterial.map.offset.x = Math.sin(performance.now() / 600 + r.wire.id.length) * 0.35
      }
      invalidate()
    }
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    const id = (e.object.userData as { wireId?: string }).wireId
    if (!id || !interactive.current) return
    e.stopPropagation()
    if (e.delta > 6) return
    handlers.current.onSelectWire(id)
  }

  return (
    <group
      ref={group}
      onClick={onClick}
      onPointerMove={(e) => {
        const id = (e.object.userData as { wireId?: string }).wireId
        if (!id || !interactive.current) return
        e.stopPropagation()
        handlers.current.onHoverWire(id)
      }}
      onPointerOut={() => handlers.current.onHoverWire(null)}
    />
  )
}
