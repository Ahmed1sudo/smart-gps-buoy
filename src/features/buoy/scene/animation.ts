import * as THREE from 'three'
import { MM } from '../model/dimensions'
import { MESH_BY_ID, type MeshId, type OpenGroup } from '../model/parts'

/** Shared, mutable animation progress (read every frame, never in React state). */
export interface AnimState {
  explode: number
  open: number
  explodeTarget: number
  openTarget: number
  /** True while anything is still moving. */
  moving: boolean
}

export const createAnim = (explode = 0, open = 0): AnimState => ({
  explode,
  open,
  explodeTarget: explode,
  openTarget: open,
  moving: true,
})

const smooth = (a: number, b: number, t: number) => {
  const x = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1)
  return x * x * (3 - 2 * x)
}
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Overall spacing of Exploded View (1 = offsets as listed in parts.ts). */
export const EXPLODE_SCALE = 0.8

/** Pivot (mm) each open group rotates around. */
export const OPEN_PIVOT: Record<OpenGroup, [number, number, number]> = {
  cap: [0, 165, 0],
  sleeve: [0, 120, 0],
  core: [0, 0, 0],
}

/**
 * Pose of a part for given explode and open progress.
 * Opening: the cap unscrews a quarter turn, lifts, then swings aside;
 * the yellow sleeve lifts clear of the electronics and slides the other way.
 */
export function partPose(id: MeshId, explode: number, open: number, pos: THREE.Vector3, rot: THREE.Euler) {
  const def = MESH_BY_ID[id]
  const e = ease(explode)
  const k = EXPLODE_SCALE * e
  pos.set(def.explode[0] * k * MM, def.explode[1] * k * MM, def.explode[2] * k * MM)
  rot.set(0, 0, 0)
  if (open <= 0) return
  if (def.open === 'cap') {
    const unscrew = smooth(0, 0.42, open)
    const away = smooth(0.32, 1, open)
    rot.y = -Math.PI / 2 * unscrew
    rot.z = 0.22 * away
    pos.y += (22 * unscrew + 96 * away) * MM
    pos.x += -82 * away * MM
  } else if (def.open === 'sleeve') {
    const lift = smooth(0.28, 0.72, open)
    const slide = smooth(0.58, 1, open)
    pos.y += 82 * lift * MM - 64 * slide * MM
    pos.x += 98 * slide * MM
  }
}

/** Expected extents (mm) used for camera framing. */
export function stateBounds(explode: boolean, open: boolean) {
  if (explode) return { minX: -84, maxX: 50, minY: -118, maxY: 352 }
  if (open) return { minX: -140, maxX: 145, minY: 0, maxY: 325 }
  return { minX: -42, maxX: 42, minY: 0, maxY: 180 }
}
