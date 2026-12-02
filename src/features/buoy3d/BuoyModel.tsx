import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html, Outlines } from '@react-three/drei'
import { BUOY_PARTS, PART_BY_ID, type BuoyPartId, type LightMode, type ViewMode } from './buoyParts'
import { createLedTexture, createRadialAlpha, createSolarTexture } from './textures'

interface BuoyModelProps {
  mode: ViewMode
  light: LightMode
  selected: BuoyPartId | null
  onSelect: (id: BuoyPartId | null) => void
  reducedMotion: boolean
}

const OUTLINE_COLOR = '#19d3c5'
const HIGHLIGHT_EMISSIVE = new THREE.Color('#0fb5a8')
const BLACK = new THREE.Color('#000000')

/* Housing profile (radius, height) revolved around the vertical axis. */
const HOUSING_PROFILE: [number, number][] = [
  [0.001, -1.22],
  [0.2, -1.205],
  [0.42, -1.12],
  [0.64, -0.96],
  [0.84, -0.72],
  [0.98, -0.44],
  [1.05, -0.15],
  [1.065, 0.12],
  [1.055, 0.36],
  [1.03, 0.5],
  [0.99, 0.56],
  [0.001, 0.56],
]

/** Where the floating name label is anchored for each part (assembled coordinates). */
const LABEL_ANCHOR: Record<BuoyPartId, [number, number, number]> = {
  'gps-antenna': [0.28, 1.42, 0],
  'transparent-dome': [0.72, 1.05, 0],
  'solar-panel': [0.86, 0.66, 0],
  'led-ring': [1.12, 0.37, 0],
  housing: [1.08, -0.35, 0],
  'attachment-ring': [0.3, -1.85, 0],
}

/* ------------------------------------------------------------------ */

interface PartGroupProps {
  id: BuoyPartId
  progress: React.RefObject<number>
  selected: boolean
  hovered: boolean
  onSelect: (id: BuoyPartId) => void
  onHover: (id: BuoyPartId | null) => void
  children: ReactNode
}

/** Wraps a component: handles explode offset, pointer events and the name label. */
function PartGroup({ id, progress, selected, hovered, onSelect, onHover, children }: PartGroupProps) {
  const ref = useRef<THREE.Group>(null)
  const offset = PART_BY_ID[id].explodeOffset

  useFrame(() => {
    if (ref.current) ref.current.position.y = offset * (progress.current ?? 0)
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    // Ignore clicks that were really the end of a rotate drag
    if (e.delta > 6) return
    onSelect(id)
  }

  return (
    <group
      ref={ref}
      name={id}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover(id)
      }}
      onPointerOut={() => onHover(null)}
    >
      {children}
      {(selected || hovered) && (
        <Html
          position={LABEL_ANCHOR[id]}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}
          className="select-none"
        >
          <span
            className={`type-label ml-3 block -translate-y-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[13px] shadow-lg ${
              selected ? 'bg-buoy text-ink' : 'bg-abyss/90 text-foam'
            }`}
          >
            {PART_BY_ID[id].name}
          </span>
        </Html>
      )}
    </group>
  )
}

/** Outline shown around the selected component. */
function Highlight({ on }: { on: boolean }) {
  return on ? <Outlines thickness={0.045} color={OUTLINE_COLOR} /> : null
}

/* ------------------------------------------------------------------ */

export default function BuoyModel({ mode, light, selected, onSelect, reducedMotion }: BuoyModelProps) {
  const invalidate = useThree((s) => s.invalidate)
  const [hovered, setHovered] = useState<BuoyPartId | null>(null)
  const progress = useRef(mode === 'exploded' ? 1 : 0)
  const target = mode === 'exploded' ? 1 : 0
  const water = useRef<THREE.MeshStandardMaterial>(null)

  // Pointer cursor while hovering a component
  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  // Kick the render loop whenever state changes (frameloop is "demand")
  useEffect(() => {
    if (reducedMotion) progress.current = target
    invalidate()
  }, [target, reducedMotion, invalidate, selected, light, hovered])

  // Smoothly separate or reassemble the components
  useFrame((_, delta) => {
    const p = progress.current
    if (Math.abs(target - p) > 0.0005) {
      const k = 1 - Math.exp(-delta * 5.5)
      progress.current = p + (target - p) * k
      if (Math.abs(target - progress.current) < 0.0005) progress.current = target
      invalidate()
    }
    if (water.current) {
      const night = light === 'night'
      water.current.opacity = (night ? 0.7 : 0.5) * (1 - progress.current * 0.75)
    }
  })

  /* ---------- Geometry and materials (created once) ---------- */
  const assets = useMemo(() => {
    const housingGeo = new THREE.LatheGeometry(
      HOUSING_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)),
      96,
    )
    housingGeo.computeVertexNormals()
    const solar = createSolarTexture()
    const led = createLedTexture()
    const waterAlpha = createRadialAlpha()
    return {
      housingGeo,
      waterAlpha,
      solar,
      led,
      yellow: new THREE.MeshPhysicalMaterial({
        color: '#f5c400',
        roughness: 0.36,
        clearcoat: 0.55,
        clearcoatRoughness: 0.28,
      }),
      yellowDark: new THREE.MeshStandardMaterial({ color: '#d9a800', roughness: 0.45 }),
      bolt: new THREE.MeshStandardMaterial({ color: '#9aa3ab', metalness: 0.9, roughness: 0.35 }),
      steel: new THREE.MeshStandardMaterial({ color: '#cdd3d8', metalness: 1, roughness: 0.28 }),
      panelTop: new THREE.MeshPhysicalMaterial({
        map: solar,
        roughness: 0.25,
        metalness: 0.2,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      }),
      panelSide: new THREE.MeshStandardMaterial({ color: '#2b3a44', roughness: 0.6, metalness: 0.4 }),
      dome: new THREE.MeshPhysicalMaterial({
        color: '#eaf8fb',
        roughness: 0.04,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
      domeRim: new THREE.MeshPhysicalMaterial({
        color: '#dfeff3',
        roughness: 0.15,
        transparent: true,
        opacity: 0.6,
      }),
      white: new THREE.MeshStandardMaterial({ color: '#f4f6f6', roughness: 0.45 }),
      whiteShade: new THREE.MeshStandardMaterial({ color: '#cfd6da', roughness: 0.5 }),
      ledBand: new THREE.MeshStandardMaterial({
        map: led.map,
        emissiveMap: led.emissive,
        emissive: new THREE.Color('#c8f7ff'),
        emissiveIntensity: 0,
        roughness: 0.3,
        metalness: 0.1,
        side: THREE.DoubleSide,
      }),
      ledEdge: new THREE.MeshStandardMaterial({ color: '#1c2f37', roughness: 0.5 }),
    }
  }, [])

  // Dispose GPU resources when the viewer unmounts
  useEffect(
    () => () => {
      assets.housingGeo.dispose()
      assets.solar.dispose()
      assets.waterAlpha.dispose()
      assets.led.map.dispose()
      assets.led.emissive.dispose()
      Object.values(assets).forEach((a) => {
        if (a instanceof THREE.Material) a.dispose()
      })
    },
    [assets],
  )

  // Night mode switches the LED ring on
  useEffect(() => {
    const night = light === 'night'
    const m = assets.ledBand
    m.emissiveIntensity = night ? 3.2 : 0
    m.toneMapped = !night
    m.needsUpdate = true
    invalidate()
  }, [light, assets, invalidate])

  // Tint the selected (or hovered) component so it stands out
  useEffect(() => {
    const groups: Record<BuoyPartId, THREE.MeshStandardMaterial[]> = {
      'gps-antenna': [assets.white, assets.whiteShade],
      'transparent-dome': [assets.domeRim],
      'solar-panel': [assets.panelTop, assets.panelSide],
      'led-ring': [assets.ledEdge],
      housing: [assets.yellow, assets.yellowDark],
      'attachment-ring': [assets.steel, assets.bolt],
    }
    for (const part of BUOY_PARTS) {
      const amount = part.id === selected ? 0.2 : part.id === hovered ? 0.1 : 0
      for (const mat of groups[part.id]) {
        mat.emissive.copy(amount > 0 ? HIGHLIGHT_EMISSIVE : BLACK)
        mat.emissiveIntensity = amount
      }
    }
    invalidate()
  }, [selected, hovered, assets, invalidate])

  const common = {
    progress,
    onSelect: (id: BuoyPartId) => onSelect(selected === id ? null : id),
    onHover: setHovered,
  }
  const sel = (id: BuoyPartId) => ({ selected: selected === id, hovered: hovered === id && selected !== id })

  const boltAngles = useMemo(() => Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2 + Math.PI / 8), [])
  const night = light === 'night'

  return (
    <group position={[0, -0.05, 0]}>
      {/* ---------------- GPS antenna ---------------- */}
      <PartGroup id="gps-antenna" {...common} {...sel('gps-antenna')}>
        <mesh position={[0, 1.215, 0]} material={assets.whiteShade} castShadow>
          <cylinderGeometry args={[0.15, 0.17, 0.05, 40]} />
          <Highlight on={selected === 'gps-antenna'} />
        </mesh>
        <mesh position={[0, 1.3, 0]} material={assets.white} castShadow>
          <cylinderGeometry args={[0.19, 0.19, 0.13, 48]} />
          <Highlight on={selected === 'gps-antenna'} />
        </mesh>
        <mesh position={[0, 1.365, 0]} scale={[1, 0.32, 1]} material={assets.white}>
          <sphereGeometry args={[0.19, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, 1.28, 0]} rotation={[Math.PI / 2, 0, 0]} material={assets.whiteShade}>
          <torusGeometry args={[0.192, 0.006, 8, 48]} />
        </mesh>
      </PartGroup>

      {/* ---------------- Transparent dome ---------------- */}
      <PartGroup id="transparent-dome" {...common} {...sel('transparent-dome')}>
        <mesh position={[0, 0.645, 0]} scale={[1, 0.62, 1]} material={assets.dome} renderOrder={2}>
          <sphereGeometry args={[0.88, 64, 28, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <Highlight on={selected === 'transparent-dome'} />
        </mesh>
        <mesh position={[0, 0.655, 0]} rotation={[Math.PI / 2, 0, 0]} material={assets.domeRim}>
          <torusGeometry args={[0.885, 0.028, 12, 72]} />
        </mesh>
      </PartGroup>

      {/* ---------------- Solar panel ---------------- */}
      <PartGroup id="solar-panel" {...common} {...sel('solar-panel')}>
        <mesh
          position={[0, 0.632, 0]}
          material={[assets.panelSide, assets.panelTop, assets.panelSide]}
          receiveShadow
        >
          <cylinderGeometry args={[0.82, 0.82, 0.032, 72]} />
          <Highlight on={selected === 'solar-panel'} />
        </mesh>
      </PartGroup>

      {/* ---------------- LED ring ---------------- */}
      <PartGroup id="led-ring" {...common} {...sel('led-ring')}>
        <mesh position={[0, 0.37, 0]} material={assets.ledBand}>
          <cylinderGeometry args={[1.072, 1.072, 0.1, 96, 1, true]} />
          <Highlight on={selected === 'led-ring'} />
        </mesh>
        {[0.42, 0.32].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={assets.ledEdge}>
            <torusGeometry args={[1.072, 0.012, 8, 96]} />
          </mesh>
        ))}
        {night && (
          <>
            {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a) => (
              <pointLight
                key={a}
                position={[Math.cos(a) * 1.6, 0.37, Math.sin(a) * 1.6]}
                color="#9fe9ff"
                intensity={3.2}
                distance={4.5}
                decay={2}
              />
            ))}
          </>
        )}
      </PartGroup>

      {/* ---------------- Protective housing ---------------- */}
      <PartGroup id="housing" {...common} {...sel('housing')}>
        <mesh geometry={assets.housingGeo} material={assets.yellow} castShadow receiveShadow>
          <Highlight on={selected === 'housing'} />
        </mesh>
        {/* top deck flange */}
        <mesh position={[0, 0.585, 0]} material={assets.yellowDark}>
          <cylinderGeometry args={[1.0, 1.0, 0.06, 96]} />
        </mesh>
        {/* moulded seam */}
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={assets.yellowDark}>
          <torusGeometry args={[1.058, 0.016, 8, 120]} />
        </mesh>
        {/* lower boss */}
        <mesh position={[0, -1.215, 0]} material={assets.yellowDark}>
          <cylinderGeometry args={[0.2, 0.24, 0.06, 40]} />
        </mesh>
        {/* deck bolts */}
        {boltAngles.map((a) => (
          <mesh key={a} position={[Math.cos(a) * 0.945, 0.622, Math.sin(a) * 0.945]} material={assets.bolt}>
            <cylinderGeometry args={[0.022, 0.022, 0.016, 12]} />
          </mesh>
        ))}
      </PartGroup>

      {/* ---------------- Metal attachment ring ---------------- */}
      <PartGroup id="attachment-ring" {...common} {...sel('attachment-ring')}>
        <mesh position={[0, -1.36, 0]} material={assets.steel}>
          <cylinderGeometry args={[0.065, 0.075, 0.26, 24]} />
          <Highlight on={selected === 'attachment-ring'} />
        </mesh>
        <mesh position={[0, -1.255, 0]} material={assets.bolt}>
          <cylinderGeometry args={[0.13, 0.13, 0.04, 6]} />
        </mesh>
        <mesh position={[0, -1.7, 0]} material={assets.steel} castShadow>
          <torusGeometry args={[0.2, 0.045, 20, 56]} />
          <Highlight on={selected === 'attachment-ring'} />
        </mesh>
      </PartGroup>

      {/* ---------------- Sea surface (context only, not selectable) ---------------- */}
      <mesh
        position={[0, -0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
        renderOrder={1}
      >
        <circleGeometry args={[3, 72]} />
        <meshStandardMaterial
          ref={water}
          alphaMap={assets.waterAlpha}
          color={night ? '#06324a' : '#2f8794'}
          transparent
          opacity={0.42}
          depthWrite={false}
          roughness={0.18}
          metalness={0.1}
        />
      </mesh>
    </group>
  )
}
