import { useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { DIM, MM } from '../model/dimensions'
import { useMat, withSectionColor } from '../scene/materialBank'
import type { Quality } from '../scene/studioTypes'
import { annulus, lathe, p3, recipes, segs } from './shared'
import { housingLabel, solarTexture } from './textures'

interface Q {
  q: Quality
}

/* ===================================================================== */
/* Dome                                                                   */
/* ===================================================================== */
export function Dome({ q }: Q) {
  const { base, top, radius } = DIM.dome
  const clear = useMat('dome', 'clear', q === 'high' ? recipes.clearHigh : recipes.clearLow)
  const rim = useMat('dome', 'rim', () => {
    const m = recipes.clearLow()
    m.opacity = 0.45
    m.roughness = 0.25
    return m
  })
  const n = segs(q, 96, 48)
  return (
    <group>
      <mesh position={p3(0, base, 0)} scale={[1, (top - base) / radius, 1]} material={clear} renderOrder={3}>
        <sphereGeometry args={[radius * MM, n, n / 3, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      {/* moulded flange */}
      <mesh geometry={useMemo(() => annulus(33.6, 36.4, base - 0.6, base + 1.1, n), [base, n])} material={rim} />
    </group>
  )
}

/* ===================================================================== */
/* Dome seal (O-ring)                                                     */
/* ===================================================================== */
export function DomeSeal() {
  const m = useMat('dome-seal', 'rubber', () => withSectionColor(recipes.rubber(), '#2a2c30'))
  return (
    <mesh position={p3(0, DIM.domeSeal.y, 0)} rotation={[Math.PI / 2, 0, 0]} material={m}>
      <torusGeometry args={[35 * MM, 0.85 * MM, 10, 96]} />
    </mesh>
  )
}

/* ===================================================================== */
/* Retaining bezel and screws                                             */
/* ===================================================================== */
export function Bezel({ q }: Q) {
  const body = useMat('bezel', 'body', () => withSectionColor(recipes.graphite(), '#4a4f56'))
  const screw = useMat('bezel', 'screw', recipes.stainless)
  const socket = useMat('bezel', 'socket', recipes.epoxy)
  const geo = useMemo(
    () =>
      lathe(
        [
          [37.7, 148],
          [40.05, 148],
          [40.05, 152.4],
          [39.5, 153.5],
          [38.3, 154],
          [34.9, 154],
          [34.3, 153.4],
          [34.3, 150.4],
          [37.7, 150.4],
          [37.7, 148],
        ],
        segs(q, 96, 56),
      ),
    [q],
  )
  const screws = useMemo(() => Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2 + Math.PI / 6), [])
  return (
    <group>
      <mesh geometry={geo} material={body} castShadow />
      {screws.map((a) => (
        <group key={a} position={p3(Math.cos(a) * 37.2, 154, Math.sin(a) * 37.2)}>
          <mesh material={screw} position={[0, 0.03 * MM, 0]}>
            <cylinderGeometry args={[1.55 * MM, 1.55 * MM, 0.9 * MM, 20]} />
          </mesh>
          <mesh material={socket} position={[0, 0.5 * MM, 0]}>
            <cylinderGeometry args={[0.75 * MM, 0.75 * MM, 0.12 * MM, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ===================================================================== */
/* Solar panel                                                            */
/* ===================================================================== */
export function SolarPanel({ q }: Q) {
  const { y, radius, thickness } = DIM.solar
  const top = useMat('solar-panel', 'cells', () => {
    const m = new THREE.MeshPhysicalMaterial({
      map: solarTexture(q === 'high' ? 1024 : 512),
      roughness: 0.22,
      metalness: 0.15,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    })
    return m
  })
  const edge = useMat('solar-panel', 'edge', () => new THREE.MeshStandardMaterial({ color: '#15181d', roughness: 0.5 }))
  return (
    <mesh position={p3(0, y, 0)} material={[edge, top, edge]} receiveShadow>
      <cylinderGeometry args={[radius * MM, radius * MM, thickness * MM, segs(q, 96, 48)]} />
    </mesh>
  )
}

/* ===================================================================== */
/* GPS / GNSS antenna and mount                                           */
/* ===================================================================== */
export function GnssAntenna() {
  const g = DIM.gnss
  const white = useMat('gnss-antenna', 'white', recipes.white)
  const mount = useMat('gnss-antenna', 'mount', recipes.whiteMatte)
  const gold = useMat('gnss-antenna', 'gold', recipes.gold)
  const h = g.puckTop - g.puckBottom
  return (
    <group>
      {/* base plate clamped on the panel */}
      <mesh material={mount} position={p3(0, 154.1, 0)}>
        <cylinderGeometry args={[6.5 * MM, 7 * MM, 1.2 * MM, 32]} />
      </mesh>
      {/* mounting post */}
      <mesh material={mount} position={p3(0, (g.mountBottom + g.mountTop) / 2, 0)}>
        <cylinderGeometry args={[3.2 * MM, 3.6 * MM, (g.mountTop - g.mountBottom) * MM, 24]} />
      </mesh>
      {/* coax connector under the puck */}
      <mesh material={gold} position={p3(0, g.mountTop - 0.6, 3.6)} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.9 * MM, 0.9 * MM, 1.6 * MM, 12]} />
      </mesh>
      {/* radome puck */}
      <RoundedBox
        args={[g.size * MM, h * MM, g.size * MM]}
        radius={2.6 * MM}
        smoothness={4}
        position={p3(0, g.puckBottom + h / 2, 0)}
        material={white}
        castShadow
      />
      {/* moulded top recess */}
      <mesh material={mount} position={p3(0, g.puckTop + 0.02, 0)} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7 * MM, 7.6 * MM, 48]} />
      </mesh>
    </group>
  )
}

/* ===================================================================== */
/* LED diffuser band                                                      */
/* ===================================================================== */
export function LedDiffuser({ q, glow }: Q & { glow: THREE.Texture }) {
  const m = useMat('led-diffuser', 'frosted', () => {
    const mat = withSectionColor(recipes.frosted(), '#c7cbc8')
    mat.emissiveMap = glow
    if (q === 'low') {
      mat.transmission = 0
      mat.transparent = true
      mat.opacity = 0.92
    }
    return mat
  })
  const geo = useMemo(
    () =>
      lathe(
        [
          [37.9, DIM.ledBand.bottom],
          [40.05, DIM.ledBand.bottom],
          [40.35, DIM.ledBand.bottom + 0.5],
          [40.35, DIM.ledBand.top - 0.5],
          [40.05, DIM.ledBand.top],
          [37.9, DIM.ledBand.top],
          [37.9, DIM.ledBand.bottom],
        ],
        segs(q, 128, 64),
      ),
    [q],
  )
  return <mesh geometry={geo} material={m} />
}

/* ===================================================================== */
/* Upper housing (yellow)                                                 */
/* ===================================================================== */
export function UpperHousing({ q }: Q) {
  const shell = useMat('upper-housing', 'yellow', () => withSectionColor(recipes.yellow(), '#a77c06'))
  const label = useMat('upper-housing', 'label', () => {
    const t = housingLabel()
    return new THREE.MeshStandardMaterial({
      map: t,
      transparent: true,
      roughness: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  })
  const boss = useMat('upper-housing', 'boss', () => withSectionColor(recipes.yellow(), '#a77c06'))
  const geo = useMemo(
    () =>
      lathe(
        [
          [38.9, 92],
          [39.55, 92.6],
          [39.55, 95.4],
          [40, 96],
          [40, 110.8],
          [39.25, 111.5],
          [39.25, 113.3],
          [40, 114],
          [40, 135.2],
          [39.4, 135.7],
          [37.95, 135.9],
          [37.95, 145.7],
          [39.4, 145.8],
          [40, 146.3],
          [40, 147.5],
          [39.5, 148],
          [37.6, 148],
          [37.6, 93.6],
          [38.3, 92.4],
          [38.9, 92],
        ],
        segs(q, 128, 64),
      ),
    [q],
  )
  // Label panel wrapped on the front of the housing
  const labelGeo = useMemo(() => {
    const arc = 0.62
    return new THREE.CylinderGeometry(40.08 * MM, 40.08 * MM, 15.5 * MM, 32, 1, true, -arc / 2, arc)
  }, [])
  const bosses = useMemo(() => [0, 1, 2, 3].map((i) => (i / 4) * Math.PI * 2 + Math.PI / 4), [])
  return (
    <group>
      <mesh geometry={geo} material={shell} castShadow receiveShadow />
      <mesh geometry={labelGeo} material={label} position={p3(0, 123.5, 0)} />
      {/* internal screw bosses for the bezel */}
      {bosses.map((a) => (
        <mesh key={a} material={boss} position={p3(Math.cos(a) * 36.4, 143, Math.sin(a) * 36.4)}>
          <cylinderGeometry args={[2.2 * MM, 2.2 * MM, 9 * MM, 14]} />
        </mesh>
      ))}
    </group>
  )
}

/* ===================================================================== */
/* Lower housing (black)                                                  */
/* ===================================================================== */
export function LowerHousing({ q }: Q) {
  const shell = useMat('lower-housing', 'black', () => withSectionColor(recipes.black(), '#4b4f55'))
  const geo = useMemo(
    () =>
      lathe(
        [
          [0, 33],
          [18.5, 33],
          [23, 33.4],
          [27.5, 35],
          [31.5, 37.6],
          [35, 41.4],
          [37.6, 45.5],
          [39.3, 50],
          [39.8, 53],
          [40, 56],
          [40, 64],
          [39.35, 64.6],
          [39.35, 66.4],
          [40, 67],
          [40, 76],
          [39.35, 76.6],
          [39.35, 78.4],
          [40, 79],
          [40, 88.4],
          [39.4, 89.2],
          [38.9, 92],
          [37.6, 92],
          [37.6, 52.5],
          [36.2, 46.5],
          [33, 41],
          [28, 37.4],
          [20, 35.6],
          [0, 35.4],
        ],
        segs(q, 128, 64),
      ),
    [q],
  )
  return <mesh geometry={geo} material={shell} castShadow receiveShadow />
}

/* ===================================================================== */
/* Internal mounting frame                                                */
/* ===================================================================== */
export function InternalFrame({ q }: Q) {
  const f = DIM.frame
  const nylon = useMat('internal-frame', 'nylon', () => withSectionColor(recipes.nylon(), '#6b7078'))
  const brass = useMat('internal-frame', 'brass', recipes.brass)
  const n = segs(q, 96, 48)
  const bottomRing = useMemo(() => annulus(28, f.ringRadius, f.bottom, f.bottom + 2.5, n), [f, n])
  const topRing = useMemo(() => annulus(33.2, f.ringRadius, f.top - 2.4, f.top, n), [f, n])
  const rails = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3]
  const railH = f.top - f.bottom
  // brass standoffs for the power board
  const standoffs: [number, number][] = [
    [24, 15],
    [-24, 15],
    [24, -15],
    [-24, -15],
  ]
  return (
    <group>
      <mesh geometry={bottomRing} material={nylon} castShadow />
      <mesh geometry={topRing} material={nylon} />
      {rails.map((a) => (
        <group key={a} position={p3(Math.cos(a) * f.railRadius, f.bottom + railH / 2, Math.sin(a) * f.railRadius)} rotation={[0, -a, 0]}>
          <mesh material={nylon} castShadow>
            <boxGeometry args={[4 * MM, railH * MM, 5 * MM]} />
          </mesh>
          {/* main-board bracket: L-shaped arm reaching inward */}
          <mesh material={nylon} position={p3(-3.4, DIM.mainBoard.y - (f.bottom + railH / 2) - 2.2, 0)}>
            <boxGeometry args={[7 * MM, 2.4 * MM, 6 * MM]} />
          </mesh>
          {/* LED ring clip */}
          <mesh material={nylon} position={p3(-1.2, DIM.ledPcb.y - (f.bottom + railH / 2) - 1.4, 0)}>
            <boxGeometry args={[4 * MM, 1.6 * MM, 6 * MM]} />
          </mesh>
        </group>
      ))}
      {standoffs.map(([x, z]) => (
        <mesh key={`${x}${z}`} material={brass} position={p3(x, (f.bottom + 2.5 + DIM.powerBoard.y - 0.8) / 2, z)}>
          <cylinderGeometry args={[1.7 * MM, 1.7 * MM, (DIM.powerBoard.y - 0.8 - f.bottom - 2.5) * MM, 6]} />
        </mesh>
      ))}
    </group>
  )
}

/* ===================================================================== */
/* Body seal, bulkhead and grommet                                        */
/* ===================================================================== */
export function BodySeal({ q }: Q) {
  const rubber = useMat('body-seal', 'rubber', () => withSectionColor(recipes.rubber(), '#2a2c30'))
  const plate = useMat('body-seal', 'plate', () => withSectionColor(recipes.nylon(), '#6b7078'))
  const n = segs(q, 96, 48)
  const bulk = useMemo(
    () =>
      lathe(
        [
          [0, DIM.bulkhead.y - 1.5],
          [37.2, DIM.bulkhead.y - 1.5],
          [37.5, DIM.bulkhead.y - 1.2],
          [37.5, DIM.bulkhead.y + 1.2],
          [37.2, DIM.bulkhead.y + 1.5],
          [0, DIM.bulkhead.y + 1.5],
        ],
        n,
      ),
    [n],
  )
  return (
    <group>
      <mesh geometry={bulk} material={plate} />
      {/* main body O-ring */}
      <mesh position={p3(0, DIM.midSeal.y, 0)} rotation={[Math.PI / 2, 0, 0]} material={rubber}>
        <torusGeometry args={[38.9 * MM, 1.05 * MM, 10, 128]} />
      </mesh>
      {/* cable grommet */}
      <mesh position={p3(-12.8, DIM.bulkhead.y, -18)} material={rubber}>
        <cylinderGeometry args={[3.6 * MM, 3.6 * MM, 5 * MM, 24]} />
      </mesh>
      <mesh position={p3(-12.8, DIM.bulkhead.y + 2.6, -18)} rotation={[Math.PI / 2, 0, 0]} material={rubber}>
        <torusGeometry args={[3.6 * MM, 0.8 * MM, 8, 24]} />
      </mesh>
    </group>
  )
}

/* ===================================================================== */
/* Mounting bracket (base plate + pad-eye)                                */
/* ===================================================================== */
export function MountBracket() {
  const steel = useMat('mount-bracket', 'steel', recipes.stainless)
  const bolt = useMat('mount-bracket', 'bolt', recipes.steelDark)
  const padEye = useMemo(() => {
    const s = new THREE.Shape()
    const hw = 9 * MM
    const top = (DIM.basePlate.y - 1) * MM
    const cy = DIM.padEye.holeY * MM
    const r = 6.2 * MM
    s.moveTo(-hw, top)
    s.lineTo(hw, top)
    s.lineTo(hw, cy + 3 * MM)
    s.absarc(0, cy, r, Math.atan2(3 * MM, hw) * 0 + 0.0, Math.PI, true)
    s.lineTo(-hw, top)
    const hole = new THREE.Path()
    hole.absarc(0, cy, 3.3 * MM, 0, Math.PI * 2, false)
    s.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(s, {
      depth: DIM.padEye.thickness * MM,
      bevelEnabled: true,
      bevelThickness: 0.4 * MM,
      bevelSize: 0.4 * MM,
      bevelSegments: 2,
      curveSegments: 24,
    })
    g.translate(0, 0, (-DIM.padEye.thickness / 2) * MM)
    return g
  }, [])
  const bolts = [0, 1, 2, 3].map((i) => (i / 4) * Math.PI * 2 + Math.PI / 4)
  return (
    <group>
      <mesh material={steel} position={p3(0, DIM.basePlate.y, 0)} castShadow>
        <cylinderGeometry args={[DIM.basePlate.radius * MM, DIM.basePlate.radius * MM, DIM.basePlate.thickness * MM, 48]} />
      </mesh>
      <mesh geometry={padEye} material={steel} castShadow />
      {bolts.map((a) => (
        <mesh key={a} material={bolt} position={p3(Math.cos(a) * 11, DIM.basePlate.y - 1.9, Math.sin(a) * 11)}>
          <cylinderGeometry args={[2.1 * MM, 2.1 * MM, 1.4 * MM, 6]} />
        </mesh>
      ))}
    </group>
  )
}

/* ===================================================================== */
/* Attachment ring                                                        */
/* ===================================================================== */
export function AttachmentRing() {
  const steel = useMat('attachment-ring', 'steel', recipes.stainless)
  const r = DIM.ring
  return (
    <mesh material={steel} position={p3(0, r.centerY, 0)} rotation={[0, Math.PI / 2, 0]} castShadow>
      <torusGeometry args={[r.radius * MM, r.wire * MM, 20, 64]} />
    </mesh>
  )
}
