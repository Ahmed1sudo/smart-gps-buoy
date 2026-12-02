import { useLayoutEffect, useRef, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { MM } from '../model/dimensions'
import { MESH_BY_ID, type MeshId } from '../model/parts'
import { OPEN_PIVOT, partPose, type AnimState } from './animation'

export interface PartEvents {
  /** Returns false when a click on this part should pass through (ghosted or cut away). */
  canPick: (id: MeshId, point: THREE.Vector3) => boolean
  onPick: (id: MeshId) => void
  onHover: (id: MeshId | null) => void
}

interface PartGroupProps {
  id: MeshId
  anim: React.RefObject<AnimState>
  registry: Map<MeshId, THREE.Object3D>
  events: PartEvents
  children: ReactNode
}

const _p = new THREE.Vector3()
const _r = new THREE.Euler()

/** Positions a part for the current explode/open progress and handles picking. */
export default function PartGroup({ id, anim, registry, events, children }: PartGroupProps) {
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  const pivot = OPEN_PIVOT[MESH_BY_ID[id].open]

  useLayoutEffect(() => {
    if (inner.current) registry.set(id, inner.current)
    return () => {
      registry.delete(id)
    }
  }, [id, registry])

  useFrame(() => {
    const a = anim.current
    const o = outer.current
    if (!a || !o) return
    partPose(id, a.explode, a.open, _p, _r)
    o.position.set(_p.x + pivot[0] * MM, _p.y + pivot[1] * MM, _p.z + pivot[2] * MM)
    o.rotation.copy(_r)
  }, -1)

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!events.canPick(id, e.point)) return // let the click reach what is behind
    e.stopPropagation()
    if (e.delta > 6) return // end of a rotate drag, not a click
    events.onPick(id)
  }

  return (
    <group ref={outer} name={`part-${id}`}>
      <group
        ref={inner}
        position={[-pivot[0] * MM, -pivot[1] * MM, -pivot[2] * MM]}
        onClick={handleClick}
        onPointerMove={(e) => {
          if (!events.canPick(id, e.point)) return
          e.stopPropagation()
          events.onHover(id)
        }}
        onPointerOut={() => events.onHover(null)}
      >
        {children}
      </group>
    </group>
  )
}
