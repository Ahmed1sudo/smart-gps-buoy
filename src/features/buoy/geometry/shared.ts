import * as THREE from 'three'
import { MM } from '../model/dimensions'
import type { Quality } from '../scene/studioTypes'
import { moldedBump } from './textures'

/** Revolve a profile given in millimetres as [radius, height] pairs. */
export function lathe(profile: [number, number][], segments = 96) {
  const g = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001) * MM, y * MM)),
    segments,
  )
  g.computeVertexNormals()
  return g
}

/** A flat ring (annulus) between two radii, extruded between two heights (mm). */
export function annulus(rIn: number, rOut: number, y0: number, y1: number, segments = 96, chamfer = 0.3) {
  const c = Math.min(chamfer, (y1 - y0) / 3, (rOut - rIn) / 3)
  return lathe(
    [
      [rIn, y0],
      [rOut - c, y0],
      [rOut, y0 + c],
      [rOut, y1 - c],
      [rOut - c, y1],
      [rIn + c, y1],
      [rIn, y1 - c],
      [rIn, y0],
    ],
    segments,
  )
}

export const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x * MM, y * MM, z * MM)
export const p3 = (x: number, y: number, z: number) => [x * MM, y * MM, z * MM] as [number, number, number]

let sharedBump: THREE.Texture | null = null
export function bump() {
  if (!sharedBump) sharedBump = moldedBump()
  return sharedBump
}

/* --------------------------- Material recipes --------------------------- */

export const recipes = {
  yellow: () =>
    new THREE.MeshPhysicalMaterial({
      color: '#eeb312',
      roughness: 0.52,
      metalness: 0,
      clearcoat: 0.18,
      clearcoatRoughness: 0.6,
      bumpMap: bump(),
      bumpScale: 0.6,
    }),
  black: () =>
    new THREE.MeshPhysicalMaterial({
      color: '#1b1d20',
      roughness: 0.64,
      metalness: 0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.7,
      bumpMap: bump(),
      bumpScale: 0.6,
    }),
  graphite: () => new THREE.MeshStandardMaterial({ color: '#2b2f35', roughness: 0.55, metalness: 0.15 }),
  nylon: () => new THREE.MeshStandardMaterial({ color: '#41464d', roughness: 0.82, metalness: 0 }),
  stainless: () =>
    new THREE.MeshPhysicalMaterial({
      color: '#c9ced3',
      metalness: 1,
      roughness: 0.3,
      anisotropy: 0.75,
    }),
  steelDark: () => new THREE.MeshStandardMaterial({ color: '#8e979f', metalness: 1, roughness: 0.38 }),
  brass: () => new THREE.MeshStandardMaterial({ color: '#c8a25a', metalness: 1, roughness: 0.35 }),
  gold: () => new THREE.MeshStandardMaterial({ color: '#d6b15c', metalness: 1, roughness: 0.25 }),
  rubber: () => new THREE.MeshStandardMaterial({ color: '#121315', roughness: 0.88, metalness: 0 }),
  white: () => new THREE.MeshStandardMaterial({ color: '#eef0ee', roughness: 0.42, metalness: 0 }),
  whiteMatte: () => new THREE.MeshStandardMaterial({ color: '#dcdfdc', roughness: 0.7, metalness: 0 }),
  epoxy: () => new THREE.MeshStandardMaterial({ color: '#16181b', roughness: 0.6, metalness: 0 }),
  ceramic: () => new THREE.MeshStandardMaterial({ color: '#b49f78', roughness: 0.55, metalness: 0 }),
  jst: () => new THREE.MeshStandardMaterial({ color: '#efe7d2', roughness: 0.55, metalness: 0 }),
  fr4: () => new THREE.MeshStandardMaterial({ color: '#7a6c4f', roughness: 0.7 }),
  pcbBottom: () => new THREE.MeshStandardMaterial({ color: '#121519', roughness: 0.55 }),
  clearLow: () =>
    new THREE.MeshPhysicalMaterial({
      color: '#eef6f8',
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    }),
  clearHigh: () =>
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.04,
      metalness: 0,
      transmission: 1,
      thickness: 0.25,
      ior: 1.49,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      specularIntensity: 1,
      transparent: true,
      opacity: 1,
      depthWrite: false,
    }),
  frosted: () =>
    new THREE.MeshPhysicalMaterial({
      color: '#f2f5f3',
      roughness: 0.62,
      metalness: 0,
      transmission: 0.35,
      thickness: 0.3,
      emissive: new THREE.Color('#fff4dc'),
      emissiveIntensity: 0,
    }),
}

export function segs(q: Quality, high: number, low: number) {
  return q === 'high' ? high : low
}
