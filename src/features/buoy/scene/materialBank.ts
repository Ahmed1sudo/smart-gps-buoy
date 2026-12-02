import { createContext, useContext, useMemo } from 'react'
import * as THREE from 'three'

/**
 * Every part owns its own material instances, so a single part can be
 * highlighted, dimmed or sectioned without affecting the others.
 */
export type BankKey = string

export interface BankEntry {
  material: THREE.Material
  baseOpacity: number
  baseTransparent: boolean
  baseDepthWrite: boolean
  baseEmissive?: THREE.Color
  baseEmissiveIntensity?: number
}

export class MaterialBank {
  readonly byPart = new Map<BankKey, BankEntry[]>()
  private cache = new Map<string, THREE.Material>()

  get<M extends THREE.Material>(part: BankKey, key: string, make: () => M): M {
    const id = `${part}::${key}`
    let m = this.cache.get(id) as M | undefined
    if (!m) {
      m = make()
      m.userData.part = part
      this.cache.set(id, m)
      const entry: BankEntry = {
        material: m,
        baseOpacity: m.opacity,
        baseTransparent: m.transparent,
        baseDepthWrite: m.depthWrite,
      }
      const std = m as unknown as THREE.MeshStandardMaterial
      if (std.emissive) {
        entry.baseEmissive = std.emissive.clone()
        entry.baseEmissiveIntensity = std.emissiveIntensity
      }
      const list = this.byPart.get(part) ?? []
      list.push(entry)
      this.byPart.set(part, list)
    }
    return m
  }

  dispose() {
    for (const m of this.cache.values()) {
      for (const v of Object.values(m)) {
        if (v instanceof THREE.Texture) v.dispose()
      }
      m.dispose()
    }
    this.cache.clear()
    this.byPart.clear()
  }
}

export const BankContext = createContext<MaterialBank | null>(null)

export function useBank() {
  const bank = useContext(BankContext)
  if (!bank) throw new Error('MaterialBank missing')
  return bank
}

/** Get (or create once) a material owned by a part. */
export function useMat<M extends THREE.Material>(part: BankKey, key: string, make: () => M): M {
  const bank = useBank()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => bank.get(part, key, make), [bank, part, key])
}

/**
 * Adds a flat "section" colour to back faces, so shells look solid where the
 * cutaway plane slices through them.
 */
export function withSectionColor<M extends THREE.Material>(m: M, color: string): M {
  m.side = THREE.DoubleSide
  const c = new THREE.Color(color)
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uSection = { value: c }
    shader.fragmentShader = shader.fragmentShader
      .replace('void main() {', 'uniform vec3 uSection;\nvoid main() {')
      .replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\n if (!gl_FrontFacing) { gl_FragColor.rgb = uSection; }',
      )
  }
  m.customProgramCacheKey = () => `section-${color}`
  return m
}
