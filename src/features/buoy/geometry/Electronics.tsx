import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { DIM, MM } from '../model/dimensions'
import { useMat } from '../scene/materialBank'
import type { Quality } from '../scene/studioTypes'
import { annulus, p3, recipes, segs } from './shared'
import { canLabel, pcbTexture } from './textures'

interface Q {
  q: Quality
}

/** Axis-aligned box positioned by its centre, sizes in mm. */
function Box({
  at,
  size,
  material,
  rot,
}: {
  at: [number, number, number]
  size: [number, number, number]
  material: THREE.Material | THREE.Material[]
  rot?: [number, number, number]
}) {
  return (
    <mesh position={p3(...at)} rotation={rot} material={material}>
      <boxGeometry args={[size[0] * MM, size[1] * MM, size[2] * MM]} />
    </mesh>
  )
}

function Cyl({
  at,
  r,
  h,
  material,
  rot,
  n = 16,
}: {
  at: [number, number, number]
  r: number
  h: number
  material: THREE.Material
  rot?: [number, number, number]
  n?: number
}) {
  return (
    <mesh position={p3(...at)} rotation={rot} material={material}>
      <cylinderGeometry args={[r * MM, r * MM, h * MM, n]} />
    </mesh>
  )
}

/* ------------------------------------------------------------------ */
/* Board-level parts shared by both PCBs                                */
/* ------------------------------------------------------------------ */

/** Wire-to-board connector (small locking type), registered as a "connector". */
function Jst({ at, pins, rotY = 0 }: { at: [number, number, number]; pins: number; rotY?: number }) {
  const body = useMat('connectors', 'jst', recipes.jst)
  const pin = useMat('connectors', 'pin', recipes.gold)
  const w = 2 + pins * 2
  return (
    <group position={p3(...at)} rotation={[0, rotY, 0]}>
      <mesh material={body} position={p3(0, 2.4, 0)}>
        <boxGeometry args={[w * MM, 4.8 * MM, 4.5 * MM]} />
      </mesh>
      {Array.from({ length: pins }, (_, i) => (
        <mesh key={i} material={pin} position={p3(-w / 2 + 2 + i * 2, 0.4, 2.6)}>
          <boxGeometry args={[0.5 * MM, 0.8 * MM, 1.2 * MM]} />
        </mesh>
      ))}
    </group>
  )
}

/** Miniature coaxial antenna connector. */
function Ufl({ at }: { at: [number, number, number] }) {
  const base = useMat('connectors', 'ufl-base', recipes.epoxy)
  const gold = useMat('connectors', 'ufl-gold', recipes.gold)
  return (
    <group position={p3(...at)}>
      <mesh material={base} position={p3(0, 0.3, 0)}>
        <boxGeometry args={[3 * MM, 0.6 * MM, 3 * MM]} />
      </mesh>
      <mesh material={gold} position={p3(0, 1.0, 0)}>
        <cylinderGeometry args={[1 * MM, 1 * MM, 1.25 * MM, 16]} />
      </mesh>
    </group>
  )
}

/** Scatter of small passive components (resistors, capacitors). */
function Passives({ part, seed, area, y }: { part: string; seed: number; area: [number, number, number, number]; y: number }) {
  const cap = useMat(part, 'mlcc', recipes.ceramic)
  const res = useMat(part, 'res', recipes.epoxy)
  const items = useMemo(() => {
    let s = seed
    const r = () => {
      s = (s * 16807) % 2147483647
      return s / 2147483647
    }
    const [x0, z0, x1, z1] = area
    return Array.from({ length: 14 }, () => ({
      x: x0 + r() * (x1 - x0),
      z: z0 + r() * (z1 - z0),
      big: r() > 0.6,
      res: r() > 0.55,
      rot: r() > 0.5 ? Math.PI / 2 : 0,
    }))
  }, [seed, area])
  return (
    <>
      {items.map((it, i) => (
        <Box
          key={i}
          at={[it.x, y + (it.big ? 0.45 : 0.3), it.z]}
          size={it.big ? [2, 0.9, 1.25] : [1.6, 0.6, 0.8]}
          rot={[0, it.rot, 0]}
          material={it.res ? res : cap}
        />
      ))}
    </>
  )
}

/** A rectangular printed circuit board with textured top. */
function Pcb({
  part,
  kind,
  w,
  d,
  y,
  thickness = 1.6,
  children,
}: {
  part: string
  kind: 'main' | 'power' | 'bms'
  w: number
  d: number
  y: number
  thickness?: number
  children?: ReactNode
}) {
  const top = useMat(part, 'pcb-top', () => new THREE.MeshStandardMaterial({ map: pcbTexture(kind), roughness: 0.48, metalness: 0.05 }))
  const edge = useMat(part, 'pcb-edge', recipes.fr4)
  const bottom = useMat(part, 'pcb-bottom', recipes.pcbBottom)
  return (
    <group>
      <mesh position={p3(0, y, 0)} material={[edge, edge, top, bottom, edge, edge]} castShadow receiveShadow>
        <boxGeometry args={[w * MM, thickness * MM, d * MM]} />
      </mesh>
      {children}
    </group>
  )
}

/* ===================================================================== */
/* Power board, charge controller and regulator                           */
/* ===================================================================== */
export function PowerBoard() {
  const { y, w, d } = DIM.powerBoard
  return <Pcb part="power-board" kind="power" w={w} d={d} y={y}>
    <Passives part="power-board" seed={7} area={[-24, -14, 24, 14]} y={y + 0.8} />
    <Jst at={[-21, y + 0.8, 13.5]} pins={2} />
    <Jst at={[-21, y + 0.8, -13.5]} pins={2} />
    <Jst at={[21, y + 0.8, 13.5]} pins={3} />
  </Pcb>
}

export function ChargeController() {
  const y = DIM.powerBoard.y + 0.8
  const ic = useMat('charge-controller', 'ic', recipes.epoxy)
  const leg = useMat('charge-controller', 'leg', recipes.steelDark)
  const ferrite = useMat('charge-controller', 'ferrite', () => new THREE.MeshStandardMaterial({ color: '#3d4045', roughness: 0.75 }))
  const copper = useMat('charge-controller', 'copper', () => new THREE.MeshStandardMaterial({ color: '#b87333', metalness: 1, roughness: 0.4 }))
  const tant = useMat('charge-controller', 'tant', () => new THREE.MeshStandardMaterial({ color: '#d4a520', roughness: 0.5 }))
  return (
    <group>
      {/* controller IC (SOIC-8 style) */}
      <Box at={[-13, y + 0.75, 1]} size={[5, 1.5, 4]} material={ic} />
      {Array.from({ length: 4 }, (_, i) => (
        <group key={i}>
          <Box at={[-15.75, y + 0.35, -0.9 + i * 1.27]} size={[1, 0.25, 0.4]} material={leg} />
          <Box at={[-10.25, y + 0.35, -0.9 + i * 1.27]} size={[1, 0.25, 0.4]} material={leg} />
        </group>
      ))}
      {/* power inductor */}
      <RoundedBox args={[7 * MM, 3.4 * MM, 7 * MM]} radius={0.8 * MM} smoothness={2} position={p3(-6, y + 1.7, -8)} material={ferrite} />
      <Box at={[-6, y + 3.45, -8]} size={[4, 0.1, 4]} material={copper} />
      {/* Schottky diode */}
      <Box at={[-17, y + 1.1, -7]} size={[4.3, 2.2, 2.6]} material={ic} />
      {/* bulk capacitors */}
      <Box at={[-6, y + 1.2, 4]} size={[3.5, 2.4, 2.8]} material={tant} />
      <Box at={[-14, y + 1.2, 8]} size={[3.5, 2.4, 2.8]} material={tant} />
    </group>
  )
}

export function Regulator() {
  const y = DIM.powerBoard.y + 0.8
  const ic = useMat('regulator', 'ic', recipes.epoxy)
  const ferrite = useMat('regulator', 'ferrite', () => new THREE.MeshStandardMaterial({ color: '#3d4045', roughness: 0.75 }))
  const can = useMat('regulator', 'can', () => new THREE.MeshStandardMaterial({ color: '#b9c0c6', metalness: 1, roughness: 0.3 }))
  const sleeve = useMat('regulator', 'sleeve', () => new THREE.MeshStandardMaterial({ color: '#1f3c7a', roughness: 0.45 }))
  return (
    <group>
      {/* regulator IC (QFN style) */}
      <Box at={[11, y + 0.45, 3]} size={[3, 0.9, 3]} material={ic} />
      {/* inductor */}
      <RoundedBox args={[5.5 * MM, 2.8 * MM, 5.5 * MM]} radius={0.6 * MM} smoothness={2} position={p3(17, y + 1.4, -5)} material={ferrite} />
      {/* polymer capacitor */}
      <Cyl at={[6, y + 2.8, -9]} r={3.15} h={5.6} material={sleeve} n={24} />
      <Cyl at={[6, y + 5.65, -9]} r={3.0} h={0.1} material={can} n={24} />
      <Box at={[15, y + 0.6, 6]} size={[3.2, 1.2, 2.5]} material={ic} />
    </group>
  )
}

/* ===================================================================== */
/* Main board, ESP32, LTE/GNSS module, SIM                                */
/* ===================================================================== */
export function MainBoard() {
  const { y, w, d } = DIM.mainBoard
  const top = y + 0.8
  const metal = useMat('main-board', 'usb', () => new THREE.MeshStandardMaterial({ color: '#c3c9ce', metalness: 1, roughness: 0.3 }))
  const btn = useMat('main-board', 'btn', () => new THREE.MeshStandardMaterial({ color: '#2b2f34', roughness: 0.5 }))
  const xtal = useMat('main-board', 'xtal', () => new THREE.MeshStandardMaterial({ color: '#d0d5d9', metalness: 1, roughness: 0.3 }))
  const led = useMat('main-board', 'led', () => new THREE.MeshStandardMaterial({ color: '#7ee0a0', emissive: '#2bd170', emissiveIntensity: 0.6 }))
  const ic = useMat('main-board', 'ic', recipes.epoxy)
  return (
    <Pcb part="main-board" kind="main" w={w} d={d} y={y}>
      <Passives part="main-board" seed={21} area={[4, -20, 30, -8]} y={top} />
      <Passives part="main-board" seed={33} area={[-30, 16, -4, 20]} y={top} />
      {/* USB-C service port on the -z edge */}
      <RoundedBox args={[9 * MM, 3.2 * MM, 7.3 * MM]} radius={1.2 * MM} smoothness={3} position={p3(2, top + 1.6, -18)} material={metal} />
      {/* boot / reset buttons */}
      <Box at={[24, top + 0.9, 18]} size={[4, 1.8, 3]} material={btn} />
      <Box at={[29, top + 0.9, 18]} size={[4, 1.8, 3]} material={btn} />
      {/* crystal, LDO, status LED */}
      <Box at={[-2, top + 0.4, 16]} size={[3.2, 0.8, 2.5]} material={xtal} />
      <Box at={[27, top + 0.8, 0]} size={[3.5, 1.6, 6.5]} material={ic} />
      <Box at={[30, top + 0.3, -6]} size={[1.6, 0.6, 0.8]} material={led} />
      {/* LED driver transistor */}
      <Box at={[-25, top + 0.5, -12]} size={[2.9, 1, 1.6]} material={ic} />
      {/* connectors */}
      <Jst at={[-25, top, -18]} pins={3} rotY={Math.PI} />
      <Jst at={[15, top, -18]} pins={3} rotY={Math.PI} />
      <Ufl at={[-22, top, 18]} />
      <Ufl at={[-14, top, 18]} />
    </Pcb>
  )
}

export function Esp32Module() {
  const top = DIM.mainBoard.y + 0.8
  const sub = useMat('esp32', 'pcb', () => new THREE.MeshStandardMaterial({ color: '#1d2a3a', roughness: 0.5 }))
  const shield = useMat('esp32', 'shield', () => new THREE.MeshStandardMaterial({ map: canLabel(['ESP32 MODULE', 'CONCEPT LAYOUT']), metalness: 0.9, roughness: 0.32 }))
  const steel = useMat('esp32', 'steel', recipes.steelDark)
  const ant = useMat('esp32', 'ant', () => new THREE.MeshStandardMaterial({ color: '#b98b3e', metalness: 0.8, roughness: 0.4 }))
  return (
    <group>
      <Box at={[15, top + 0.4, 0]} size={[18, 0.8, 31.4]} material={sub} />
      {/* shield can: top face carries the label */}
      <mesh position={p3(15, top + 2.0, -4.2)} material={[steel, steel, shield, steel, steel, steel]}>
        <boxGeometry args={[16 * MM, 2.4 * MM, 18 * MM]} />
      </mesh>
      {/* printed antenna meander at the module end */}
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} at={[9 + i * 2.4, top + 0.82, 11.5]} size={[0.6, 0.05, 6]} material={ant} />
      ))}
      {/* castellated pads */}
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i}>
          <Box at={[6.2, top + 0.4, -13 + i * 1.27]} size={[0.6, 0.85, 0.7]} material={ant} />
          <Box at={[23.8, top + 0.4, -13 + i * 1.27]} size={[0.6, 0.85, 0.7]} material={ant} />
        </group>
      ))}
    </group>
  )
}

export function CellModule() {
  const top = DIM.mainBoard.y + 0.8
  const label = useMat('cell-module', 'label', () =>
    new THREE.MeshStandardMaterial({ map: canLabel(['LTE CAT-4 + GNSS', 'SIM7600G-H CLASS', 'CONCEPT']), metalness: 0.9, roughness: 0.3 }),
  )
  const steel = useMat('cell-module', 'steel', recipes.steelDark)
  const sub = useMat('cell-module', 'sub', () => new THREE.MeshStandardMaterial({ color: '#203245', roughness: 0.5 }))
  return (
    <group>
      <Box at={[-12, top + 0.4, 0]} size={[30, 0.8, 30]} material={sub} />
      <mesh position={p3(-12, top + 1.9, 0)} material={[steel, steel, label, steel, steel, steel]}>
        <boxGeometry args={[28.6 * MM, 2.2 * MM, 28.6 * MM]} />
      </mesh>
    </group>
  )
}

export function SimHolder() {
  const bottom = DIM.mainBoard.y - 0.8
  const metal = useMat('sim', 'metal', () => new THREE.MeshStandardMaterial({ color: '#cdd2d6', metalness: 1, roughness: 0.3 }))
  const card = useMat('sim', 'card', () => new THREE.MeshStandardMaterial({ color: '#e7e1cf', roughness: 0.6 }))
  const chip = useMat('sim', 'chip', recipes.gold)
  return (
    <group>
      <Box at={[-12, bottom - 0.7, 1]} size={[14, 1.4, 12.5]} material={metal} />
      {/* nano-SIM sticking slightly out of the push-push holder */}
      <Box at={[-12, bottom - 1.55, 8.2]} size={[12.3, 0.3, 3]} material={card} />
      <Box at={[-12, bottom - 1.75, 1]} size={[5, 0.1, 6]} material={chip} />
    </group>
  )
}

/* ===================================================================== */
/* LTE antenna (flexible printed antenna on the frame)                    */
/* ===================================================================== */
export function LteAntenna() {
  const a = (4 * Math.PI) / 3
  const r = 31
  const fpc = useMat('lte-antenna', 'fpc', () => new THREE.MeshStandardMaterial({ color: '#b9742c', roughness: 0.45, metalness: 0.2 }))
  const trace = useMat('lte-antenna', 'trace', () => new THREE.MeshStandardMaterial({ color: '#e2b46a', metalness: 1, roughness: 0.3 }))
  return (
    <group position={p3(Math.cos(a) * r, 134, Math.sin(a) * r)} rotation={[0, -a + Math.PI / 2, 0]}>
      <mesh material={fpc}>
        <boxGeometry args={[11 * MM, 22 * MM, 0.3 * MM]} />
      </mesh>
      {/* radiating element pattern */}
      {Array.from({ length: 5 }, (_, i) => (
        <Box key={i} at={[0, -7 + i * 3.6, 0.2]} size={[8, 0.9, 0.05]} material={trace} />
      ))}
      <Box at={[3.6, 0, 0.2]} size={[0.9, 15, 0.05]} material={trace} />
    </group>
  )
}

/* ===================================================================== */
/* LED ring board                                                         */
/* ===================================================================== */
export function LedPcb({ q, ledMaterial }: Q & { ledMaterial: THREE.Material }) {
  const board = useMat('led-pcb', 'board', () => new THREE.MeshStandardMaterial({ color: '#e9ebe8', roughness: 0.5 }))
  const n = segs(q, 96, 48)
  const geo = useMemo(() => annulus(33.2, 36.4, DIM.ledPcb.y - 0.6, DIM.ledPcb.y + 0.6, n), [n])
  const leds = useMemo(() => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2), [])
  return (
    <group>
      <mesh geometry={geo} material={board} />
      {leds.map((a) => (
        <mesh
          key={a}
          position={p3(Math.cos(a) * 37.05, DIM.ledPcb.y + 0.2, Math.sin(a) * 37.05)}
          rotation={[0, -a, 0]}
          material={ledMaterial}
        >
          <boxGeometry args={[1.2 * MM, 2 * MM, 3.4 * MM]} />
        </mesh>
      ))}
    </group>
  )
}

/* ===================================================================== */
/* Battery pack and protection board                                      */
/* ===================================================================== */
export function Battery({ q }: Q) {
  const b = DIM.battery
  const wrap = useMat('battery', 'wrap', () => new THREE.MeshPhysicalMaterial({ color: '#1f4e8f', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 }))
  const band = useMat('battery', 'band', () => new THREE.MeshStandardMaterial({ color: '#e8e6df', roughness: 0.5 }))
  const nickel = useMat('battery', 'nickel', () => new THREE.MeshStandardMaterial({ color: '#bfc5ca', metalness: 1, roughness: 0.35 }))
  const holder = useMat('battery', 'holder', () => new THREE.MeshStandardMaterial({ color: '#1a1c1f', roughness: 0.7 }))
  const n = segs(q, 32, 20)
  const zs = [-b.spacing / 2, b.spacing / 2]
  return (
    <group>
      {zs.map((z) => (
        <group key={z} position={p3(0, b.y, z)} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={wrap} castShadow>
            <cylinderGeometry args={[(b.cellDiameter / 2) * MM, (b.cellDiameter / 2) * MM, (b.cellLength - 1) * MM, n]} />
          </mesh>
          <mesh material={band} position={p3(0, 22, 0)}>
            <cylinderGeometry args={[(b.cellDiameter / 2 + 0.05) * MM, (b.cellDiameter / 2 + 0.05) * MM, 3 * MM, n]} />
          </mesh>
          <mesh material={nickel} position={p3(0, b.cellLength / 2, 0)}>
            <cylinderGeometry args={[4 * MM, 6 * MM, 1 * MM, n]} />
          </mesh>
        </group>
      ))}
      {/* holder cradle */}
      <Box at={[0, b.y - 8.5, 0]} size={[56, 2.2, 40]} material={holder} />
      <Box at={[0, b.y - 3, 0]} size={[56, 9, 2]} material={holder} />
      {/* nickel interconnects at the ends */}
      <Box at={[33.2, b.y, 0]} size={[0.4, 14, 34]} material={nickel} />
      <Box at={[-33.2, b.y, 0]} size={[0.4, 14, 34]} material={nickel} />
    </group>
  )
}

export function Bms() {
  const y = DIM.bms.y
  const ic = useMat('bms', 'ic', recipes.epoxy)
  const nickel = useMat('bms', 'nickel', () => new THREE.MeshStandardMaterial({ color: '#bfc5ca', metalness: 1, roughness: 0.35 }))
  return (
    <Pcb part="bms" kind="bms" w={36} d={12} y={y} thickness={1}>
      <Box at={[-6, y + 0.9, 0]} size={[3, 1, 3]} material={ic} />
      <Box at={[2, y + 0.9, 0]} size={[3, 1, 3]} material={ic} />
      <Box at={[9, y + 0.7, 2]} size={[2, 0.6, 1.3]} material={ic} />
      <Box at={[-17, y - 2.5, 0]} size={[2, 5, 8]} material={nickel} />
      <Box at={[17, y - 2.5, 0]} size={[2, 5, 8]} material={nickel} />
    </Pcb>
  )
}
