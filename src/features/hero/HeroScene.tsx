import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { MM } from '../buoy/model/dimensions'
import { BankContext, MaterialBank } from '../buoy/scene/materialBank'
import type { Quality } from '../buoy/scene/studioTypes'
import {
  AttachmentRing,
  Bezel,
  Dome,
  GnssAntenna,
  LedDiffuser,
  LowerHousing,
  MountBracket,
  SolarPanel,
  UpperHousing,
} from '../buoy/geometry/Mechanical'
import { ledGlowTexture } from '../buoy/geometry/textures'
import { createWaterMaterial, swellHeight } from './waterShader'
import { heroLayout } from './heroLayout'

/*
 * Cinematic "split-level" waterline shot.
 * Two cameras share the frame: one just above the surface (sky, coastline,
 * sea) renders the top part, one just below (hull, line, net, light shafts)
 * renders the bottom part. Both are aimed so the point where the buoy meets
 * the water lands on the same screen row, like a half-submerged dome port.
 */

const WATERLINE_MM = 86 // model height that sits at the surface

/* ------------------------------------------------------------------ */
function HeroBuoy({ q, animate }: { q: Quality; animate: boolean }) {
  const g = useRef<THREE.Group>(null)
  const glow = useMemo(() => ledGlowTexture(), [])
  useFrame(({ clock }) => {
    if (!g.current) return
    const t = animate ? clock.elapsedTime : 2.0
    const h = swellHeight(0, 0, t)
    const hx = swellHeight(1.5, 0, t) - swellHeight(-1.5, 0, t)
    const hz = swellHeight(0, 1.5, t) - swellHeight(0, -1.5, t)
    g.current.position.y = -WATERLINE_MM * MM + h * 0.85
    g.current.rotation.z = -hx * 0.16
    g.current.rotation.x = hz * 0.16
  })
  return (
    <group ref={g} rotation={[0, -0.5, 0]}>
      <Dome q={q} />
      <GnssAntenna />
      <SolarPanel q={q} />
      <Bezel q={q} />
      <LedDiffuser q={q} glow={glow} />
      <UpperHousing q={q} />
      <LowerHousing q={q} />
      <MountBracket />
      <AttachmentRing />
    </group>
  )
}

/* ------------------------------------------------------------------ */
function Sea({ q, water }: { q: Quality; water: THREE.ShaderMaterial }) {
  const n = q === 'high' ? 220 : 120
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={water} renderOrder={1} name="sea">
      <planeGeometry args={[1800, 1800, n, n]} />
    </mesh>
  )
}

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uSunDir: { value: new THREE.Vector3(-0.42, 0.26, -0.87).normalize() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uSunDir;
          varying vec3 vDir;
          void main() {
            float h = clamp(vDir.y, 0.0, 1.0);
            vec3 horizon = vec3(0.95, 0.84, 0.68);
            vec3 mid = vec3(0.40, 0.60, 0.80);
            vec3 zenith = vec3(0.07, 0.22, 0.45);
            vec3 c = mix(horizon, mid, smoothstep(0.0, 0.14, h));
            c = mix(c, zenith, smoothstep(0.1, 0.62, h));
            float s = max(dot(vDir, uSunDir), 0.0);
            c += vec3(1.0, 0.82, 0.55) * (pow(s, 6.0) * 0.32 + pow(s, 40.0) * 0.45);
            c += vec3(1.0, 0.97, 0.9) * smoothstep(0.9985, 0.9993, s) * 2.0;
            gl_FragColor = vec4(c, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )
  return (
    <mesh material={mat} name="sky" renderOrder={-1}>
      <sphereGeometry args={[1500, 48, 24]} />
    </mesh>
  )
}

/** Underwater backdrop: water colour near the surface, darkening with depth. */
function Abyss() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vec3 top = vec3(0.0034, 0.052, 0.085); // linear #0b4152
            vec3 bottom = vec3(0.0008, 0.0075, 0.014);
            float t = smoothstep(0.05, -0.55, vDir.y);
            gl_FragColor = vec4(mix(top, bottom, t), 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
    [],
  )
  return (
    <mesh material={mat} name="abyss" renderOrder={-1}>
      <sphereGeometry args={[500, 32, 16]} />
    </mesh>
  )
}

/** Layered rocky ridges of the Muscat coastline in the far distance. */
function Coastline() {
  const ridges = useMemo(() => {
    const layers = [
      { z: -1100, base: 30, amp: 70, color: '#8f9294', seed: 3 },
      { z: -860, base: 16, amp: 56, color: '#5e5650', seed: 7 },
      { z: -660, base: 4, amp: 34, color: '#3e3631', seed: 11 },
    ]
    return layers.map((l) => {
      const segs = 220
      const g = new THREE.PlaneGeometry(2600, 1, segs, 1)
      const pos = g.attributes.position as THREE.BufferAttribute
      let s = l.seed
      const r = () => {
        s = (s * 16807) % 2147483647
        return s / 2147483647
      }
      const phase = [r() * 6, r() * 6, r() * 6, r() * 6]
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i)
        const top = pos.getY(i) > 0
        if (top) {
          const u = x / 2600
          // ridge noise: sharp crests like the Hajar foothills behind Muscat
          const ridge = (f: number, ph: number) => 1 - Math.abs(Math.sin(u * f + ph))
          let h =
            l.base +
            l.amp *
              (0.5 * ridge(7, phase[0]) +
                0.3 * ridge(19, phase[1]) +
                0.14 * ridge(53, phase[2]) +
                0.06 * ridge(131, phase[3]) +
                0.03 * Math.sin(u * 377 + phase[0]))
          // the range falls away towards the right of the frame
          h *= 0.6 + 0.55 * THREE.MathUtils.smoothstep(-u, -0.2, 0.45)
          pos.setY(i, Math.max(h, 2))
        } else {
          pos.setY(i, -4)
        }
      }
      g.computeVertexNormals()
      return { g, l }
    })
  }, [])
  return (
    <group name="coast">
      {ridges.map(({ g, l }) => (
        <mesh key={l.z} geometry={g} position={[-120, 0, l.z]}>
          <meshBasicMaterial color={l.color} fog />
        </mesh>
      ))}
    </group>
  )
}

/** Mooring line from the attachment ring to the head rope of the net. */
function LineAndNet({ q }: { q: Quality }) {
  const rope = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -8.4, 0),
      new THREE.Vector3(0.6, -10.4, -3),
      new THREE.Vector3(2.6, -12.2, -9),
      new THREE.Vector3(5.5, -13.2, -16),
    ])
    return new THREE.TubeGeometry(curve, 64, 0.18, 8, false)
  }, [])

  const net = useMemo(() => {
    const U = q === 'high' ? 44 : 30
    const Vn = q === 'high' ? 22 : 16
    const spacing = 6.5
    const head = (u: number) =>
      new THREE.Vector3(5.5 + u * spacing * 0.62, -13.2 + Math.sin(u * 0.35) * 0.9 - u * 0.05, -16 - u * spacing * 0.7)
    const pts: THREE.Vector3[][] = []
    for (let i = 0; i < U; i++) {
      const row: THREE.Vector3[] = []
      for (let j = 0; j < Vn; j++) {
        const p = head(i).clone()
        p.y -= j * spacing * 0.86
        // billow with the current
        p.z += Math.sin(j * 0.32 + i * 0.18) * 3 + j * 1.4
        p.x += Math.sin(i * 0.5 + j * 0.2) * 0.8
        row.push(p)
      }
      pts.push(row)
    }
    // diamond mesh: diagonal links between neighbouring nodes
    const seg: number[] = []
    for (let i = 0; i < U - 1; i++) {
      for (let j = 0; j < Vn - 1; j++) {
        const a = pts[i][j]
        const b = pts[i + 1][j + 1]
        const c = pts[i + 1][j]
        const d = pts[i][j + 1]
        seg.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, d.x, d.y, d.z)
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3))
    const headRope = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((r) => r[0])), 160, 0.16, 6, false)
    const floats = pts.filter((_, i) => i % 4 === 1).map((r) => r[0])
    return { g, headRope, floats }
  }, [q])

  return (
    <group name="net">
      <mesh geometry={rope}>
        <meshStandardMaterial color="#cfc4ad" roughness={0.85} />
      </mesh>
      <lineSegments geometry={net.g}>
        <lineBasicMaterial color="#9cc7c0" transparent opacity={0.55} fog />
      </lineSegments>
      <mesh geometry={net.headRope}>
        <meshStandardMaterial color="#cfc4ad" roughness={0.85} />
      </mesh>
      {net.floats.map((p, i) => (
        <mesh key={i} position={p} scale={[1.4, 0.8, 0.8]}>
          <sphereGeometry args={[1.1, 16, 10]} />
          <meshStandardMaterial color="#d9c48c" roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

/** Sunbeams and suspended particles, visible only underwater. */
function Underwater({ q, animate }: { q: Quality; animate: boolean }) {
  const beams = useRef<THREE.Group>(null)
  const pts = useRef<THREE.Points>(null)
  const beamMat = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, 'rgba(255,255,255,0.9)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 128)
    // fade the edges so beams have no hard sides
    g.globalCompositeOperation = 'destination-in'
    const side = g.createLinearGradient(0, 0, 64, 0)
    side.addColorStop(0, 'rgba(0,0,0,0)')
    side.addColorStop(0.5, 'rgba(0,0,0,1)')
    side.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = side
    g.fillRect(0, 0, 64, 128)
    const t = new THREE.CanvasTexture(c)
    return new THREE.MeshBasicMaterial({
      map: t,
      color: '#9fe0dc',
      transparent: true,
      opacity: 0.055,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    })
  }, [])
  const dot = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 32
    const g = c.getContext('2d')!
    const grad = g.createRadialGradient(16, 16, 0, 16, 16, 16)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grad
    g.fillRect(0, 0, 32, 32)
    return new THREE.CanvasTexture(c)
  }, [])
  const particles = useMemo(() => {
    const n = q === 'high' ? 600 : 220
    const arr = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 120
      arr[i * 3 + 1] = -Math.random() * 45 - 1
      arr[i * 3 + 2] = (Math.random() - 0.5) * 90 + 10
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3))
    return g
  }, [q])
  useFrame(({ clock }) => {
    if (!animate) return
    const t = clock.elapsedTime
    if (beams.current) {
      beams.current.children.forEach((b, i) => {
        ;(b as THREE.Mesh).position.x = (b.userData.x as number) + Math.sin(t * 0.15 + i) * 3
      })
      beamMat.opacity = 0.05 + Math.sin(t * 0.4) * 0.012
    }
    if (pts.current) pts.current.position.y = Math.sin(t * 0.2) * 0.6
  })
  const beamDefs = [-40, -22, -8, 10, 26, 44]
  return (
    <group name="underwater">
      <group ref={beams}>
        {beamDefs.map((x, i) => (
          <mesh
            key={x}
            material={beamMat}
            userData={{ x }}
            position={[x, -31, -30 - i * 6]}
            rotation={[0, 0.2, 0.18]}
          >
            <planeGeometry args={[4 + (i % 3) * 3, 58]} />
          </mesh>
        ))}
      </group>
      <points ref={pts} geometry={particles}>
        <pointsMaterial map={dot} color="#cfeee8" size={0.28} sizeAttenuation transparent opacity={0.6} depthWrite={false} />
      </points>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Split render                                                        */
/* ------------------------------------------------------------------ */
function SplitRenderer({ animate, water, onFirstFrame }: { animate: boolean; water: THREE.ShaderMaterial; onFirstFrame?: () => void }) {
  const { gl, scene, size } = useThree()
  const above = useMemo(() => new THREE.PerspectiveCamera(32, 1, 0.2, 4000), [])
  const below = useMemo(() => new THREE.PerspectiveCamera(32, 1, 0.2, 600), [])
  const airFog = useMemo(() => new THREE.FogExp2('#d8d0bf', 0.001), [])
  const seaFog = useMemo(() => new THREE.FogExp2('#0b4152', 0.0105), [])
  const deep = useMemo(() => new THREE.Color('#06222e'), [])
  const first = useRef(true)

  useFrame(({ clock }) => {
    const L = heroLayout(size.width, size.height)
    const w = size.width
    const h = size.height
    const aspect = w / h
    water.uniforms.uTime.value = animate ? clock.elapsedTime : 2.0

    // Aim both cameras at the waterline point, then shift the image so that
    // point sits on the split row and the chosen column.
    const target = new THREE.Vector3(0, 0, 0)
    const setup = (cam: THREE.PerspectiveCamera, y: number, lookY: number) => {
      cam.aspect = aspect
      cam.position.set(-L.distance * 0.26, y, L.distance)
      cam.lookAt(target.x, lookY, target.z)
      const offX = (0.5 - L.column) * w
      cam.setViewOffset(w, h, offX, 0, w, h)
      cam.updateProjectionMatrix()
      // vertical: project the target, then offset so it lands on the split row
      const p = target.clone().project(cam)
      const rowNow = (1 - (p.y + 1) / 2) * h
      cam.setViewOffset(w, h, offX, rowNow - L.split * h, w, h)
      cam.updateProjectionMatrix()
    }
    setup(above, 3.2, 1.2)
    setup(below, -3.6, -4.2)

    const sky = scene.getObjectByName('sky')
    const coast = scene.getObjectByName('coast')
    const under = scene.getObjectByName('underwater')
    const abyss = scene.getObjectByName('abyss')
    const splitPx = Math.round(L.split * h)

    gl.autoClear = false
    gl.setScissorTest(true)
    gl.setViewport(0, 0, w, h)

    // ---- above the water
    gl.setScissor(0, h - splitPx, w, splitPx)
    scene.fog = airFog
    scene.background = null
    if (sky) sky.visible = true
    if (coast) coast.visible = true
    if (under) under.visible = false
    if (abyss) abyss.visible = false
    gl.clear()
    gl.render(scene, above)

    // ---- below the water
    gl.setScissor(0, 0, w, h - splitPx)
    scene.fog = seaFog
    scene.background = null
    if (sky) sky.visible = false
    if (coast) coast.visible = false
    if (under) under.visible = true
    if (abyss) abyss.visible = true
    gl.setClearColor(deep, 1)
    gl.clear()
    gl.render(scene, below)
    gl.setClearColor(0x000000, 0)

    gl.setScissorTest(false)
    if (first.current) {
      first.current = false
      onFirstFrame?.()
    }
  }, 1)
  return null
}

/** Keeps the demand loop running while the hero is visible and motion is allowed. */
function Driver({ active }: { active: boolean }) {
  const invalidate = useThree((s) => s.invalidate)
  useFrame(() => {
    if (active) invalidate()
  })
  useEffect(() => {
    invalidate()
  }, [active, invalidate])
  return null
}

export interface HeroSceneProps {
  q: Quality
  animate: boolean
  running: boolean
  onReady?: () => void
}

export default function HeroScene({ q, animate, running, onReady }: HeroSceneProps) {
  const bank = useMemo(() => new MaterialBank(), [])
  const water = useMemo(() => createWaterMaterial(), [])
  useEffect(() => () => bank.dispose(), [bank])

  return (
    <Canvas
      frameloop="demand"
      dpr={q === 'high' ? [1, 1.75] : [1, 1.25]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.0
      }}
      aria-hidden="true"
    >
      <BankContext.Provider value={bank}>
        <hemisphereLight args={['#d6e6f2', '#2c4c52', 1.0]} />
        <directionalLight position={[-40, 26, -80]} intensity={2.6} color="#ffe2b8" />
        <directionalLight position={[26, 14, 60]} intensity={1.7} color="#fff3e2" />
        <directionalLight position={[-30, 4, 40]} intensity={0.6} color="#cfe0f2" />
        <Environment resolution={128} frames={1} environmentIntensity={0.8}>
          <Lightformer form="rect" intensity={2} color="#f3e2c4" position={[-20, 8, -30]} scale={[40, 12, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} color="#9fc0dc" position={[0, 30, 0]} rotation-x={Math.PI / 2} scale={[60, 60, 1]} />
          <Lightformer form="rect" intensity={0.5} color="#1f5866" position={[0, -20, 0]} rotation-x={-Math.PI / 2} scale={[60, 60, 1]} />
          <Lightformer form="rect" intensity={0.9} color="#e6eef4" position={[20, 6, 30]} scale={[30, 12, 1]} target={[0, 0, 0]} />
        </Environment>
        <Sky />
        <Abyss />
        <Coastline />
        <Sea q={q} water={water} />
        <HeroBuoy q={q} animate={animate} />
        <LineAndNet q={q} />
        <Underwater q={q} animate={animate} />
        <SplitRenderer animate={animate} water={water} onFirstFrame={onReady} />
        <Driver active={running && animate} />
      </BankContext.Provider>
    </Canvas>
  )
}
