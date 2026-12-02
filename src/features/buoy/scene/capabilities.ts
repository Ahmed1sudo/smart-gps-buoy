import type { Quality } from './studioTypes'

/**
 * True when the browser can create a WebGL context.
 * Add `?nowebgl` to the address to force the fallback (useful for testing).
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (new URLSearchParams(window.location.search).has('nowebgl')) return false
    const c = document.createElement('canvas')
    const gl = (c.getContext('webgl2') as WebGL2RenderingContext | null) ?? (c.getContext('webgl') as WebGLRenderingContext | null)
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

/**
 * True when WebGL is drawn by a software renderer (SwiftShader, llvmpipe, Microsoft Basic
 * Render Driver), e.g. when the graphics card is blocklisted. Continuous animation is then slow
 * enough to block the page, so the homepage shows its still image instead of the live scene.
 * `?quality=high` overrides this.
 */
export function isSoftwareRenderer(): boolean {
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).get('quality') === 'high') return false
  try {
    const c = document.createElement('canvas')
    const gl = (c.getContext('webgl2') as WebGL2RenderingContext | null) ?? (c.getContext('webgl') as WebGLRenderingContext | null)
    if (!gl) return false
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER))
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return /swiftshader|llvmpipe|softpipe|basic render driver/i.test(renderer)
  } catch {
    return false
  }
}

/**
 * Adaptive rendering quality. Phones, small screens and low-memory devices get
 * lighter materials (no refraction), fewer segments and a lower pixel ratio.
 * Add `?quality=low` or `?quality=high` to override.
 */
export function detectQuality(): Quality {
  if (typeof window === 'undefined') return 'low'
  const forced = new URLSearchParams(window.location.search).get('quality')
  if (forced === 'low' || forced === 'high') return forced
  const nav = navigator as Navigator & { deviceMemory?: number }
  const small = Math.min(window.innerWidth, window.innerHeight) < 600
  const coarse = window.matchMedia?.('(pointer: coarse)').matches
  const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4
  return small || coarse || weak ? 'low' : 'high'
}
