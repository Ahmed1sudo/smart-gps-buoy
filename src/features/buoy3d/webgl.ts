/**
 * Returns true when the browser can create a WebGL context.
 * Add `?nowebgl` to the URL to force the fallback (useful for testing).
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (new URLSearchParams(window.location.search).has('nowebgl')) return false
    const canvas = document.createElement('canvas')
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ??
      (canvas.getContext('webgl') as WebGLRenderingContext | null)
    if (!gl) return false
    // Release the probe context straight away
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}
