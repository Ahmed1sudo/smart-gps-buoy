/** Shared by the 3D scene and the page overlay (no Three.js import here). */
export interface HeroLayout {
  /** Waterline row, 0 = top of the canvas. */
  split: number
  /** Buoy column, 0 = left. */
  column: number
  /** Camera distance in scene units. */
  distance: number
}

export function heroLayout(width: number, height: number): HeroLayout {
  const aspect = width / Math.max(1, height)
  if (aspect >= 1.25) return { split: 0.5, column: 0.7, distance: 50 }
  if (aspect >= 0.8) return { split: 0.5, column: 0.7, distance: 50 }
  if (width >= 640) return { split: 0.44, column: 0.72, distance: 62 }
  return { split: 0.44, column: 0.62, distance: 62 }
}

