import * as THREE from 'three'

/** Procedural texture for the dark circular solar panel (cells + bus bars). */
export function createSolarTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#10171f'
  ctx.fillRect(0, 0, size, size)

  const cells = 9
  const gap = size * 0.008
  const cell = (size - gap * (cells + 1)) / cells
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const x = gap + i * (cell + gap)
      const y = gap + j * (cell + gap)
      const g = ctx.createLinearGradient(x, y, x + cell, y + cell)
      g.addColorStop(0, '#1b2f45')
      g.addColorStop(1, '#0f1d2c')
      ctx.fillStyle = g
      ctx.fillRect(x, y, cell, cell)
      // thin fingers
      ctx.strokeStyle = 'rgba(160,185,205,0.22)'
      ctx.lineWidth = 1
      for (let k = 1; k < 4; k++) {
        ctx.beginPath()
        ctx.moveTo(x + (cell * k) / 4, y)
        ctx.lineTo(x + (cell * k) / 4, y + cell)
        ctx.stroke()
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Texture for the LED band: a dark strip with evenly spaced LEDs. */
export function createLedTexture(leds = 40): { map: THREE.CanvasTexture; emissive: THREE.CanvasTexture } {
  const w = 1024
  const h = 64
  const base = document.createElement('canvas')
  const glow = document.createElement('canvas')
  base.width = glow.width = w
  base.height = glow.height = h
  const b = base.getContext('2d')!
  const e = glow.getContext('2d')!

  b.fillStyle = '#1d3a45'
  b.fillRect(0, 0, w, h)
  e.fillStyle = '#000'
  e.fillRect(0, 0, w, h)

  const step = w / leds
  for (let i = 0; i < leds; i++) {
    const cx = step * (i + 0.5)
    const cy = h / 2
    // The band is ~67:1 on the model but 16:1 here, so LEDs are drawn
    // narrow to come out round once wrapped around the housing.
    const ry = h * 0.22
    const rx = ry * (16 / 67)
    b.fillStyle = '#d7eef2'
    b.beginPath()
    b.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    b.fill()

    e.save()
    e.translate(cx, cy)
    e.scale(16 / 67, 1)
    const g = e.createRadialGradient(0, 0, 0, 0, 0, h * 0.5)
    g.addColorStop(0, '#ffffff')
    g.addColorStop(0.45, '#ffffff')
    g.addColorStop(1, 'rgba(255,255,255,0)')
    e.fillStyle = g
    e.fillRect(-h, -h, h * 2, h * 2)
    e.restore()
  }
  const map = new THREE.CanvasTexture(base)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = THREE.RepeatWrapping
  const emissive = new THREE.CanvasTexture(glow)
  emissive.colorSpace = THREE.SRGBColorSpace
  emissive.wrapS = THREE.RepeatWrapping
  return { map, emissive }
}

/** Soft circular alpha mask so the sea surface fades out at its edge. */
export function createRadialAlpha(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.55, '#ffffff')
  g.addColorStop(1, '#000000')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  return new THREE.CanvasTexture(canvas)
}
