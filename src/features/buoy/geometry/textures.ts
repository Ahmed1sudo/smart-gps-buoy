import * as THREE from 'three'

/*
 * Procedural textures, generated once in the browser.
 * No image files are downloaded for the 3D model.
 */

function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

function finish(c: HTMLCanvasElement, srgb = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = aniso
  t.needsUpdate = true
  return t
}

/** Seeded pseudo-random so textures look the same on every load. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

/* ------------------------------------------------------------------ */
/* Photovoltaic panel                                                   */
/* ------------------------------------------------------------------ */
export function solarTexture(size = 1024) {
  const [c, g] = canvas(size, size)
  const r = size / 2
  g.fillStyle = '#0b0e14'
  g.fillRect(0, 0, size, size)

  const cells = 6
  const gap = size * 0.012
  const cell = (size * 0.9 - gap * (cells - 1)) / cells
  const off = size * 0.05
  g.save()
  g.beginPath()
  g.arc(r, r, r * 0.985, 0, Math.PI * 2)
  g.clip()
  for (let i = 0; i < cells; i++) {
    for (let j = 0; j < cells; j++) {
      const x = off + i * (cell + gap)
      const y = off + j * (cell + gap)
      // monocrystalline blue with slight variation
      const grad = g.createLinearGradient(x, y, x + cell, y + cell)
      const v = ((i * 7 + j * 3) % 5) * 3
      grad.addColorStop(0, `rgb(${22 + v},${40 + v},${92 + v})`)
      grad.addColorStop(1, `rgb(${14 + v},${28 + v},${70 + v})`)
      g.fillStyle = grad
      g.fillRect(x, y, cell, cell)
      // clipped corners (pseudo-square cells)
      g.fillStyle = '#0b0e14'
      const k = cell * 0.09
      for (const [cx, cy, sx, sy] of [
        [x, y, 1, 1],
        [x + cell, y, -1, 1],
        [x, y + cell, 1, -1],
        [x + cell, y + cell, -1, -1],
      ] as const) {
        g.beginPath()
        g.moveTo(cx, cy)
        g.lineTo(cx + k * sx, cy)
        g.lineTo(cx, cy + k * sy)
        g.closePath()
        g.fill()
      }
      // fine fingers
      g.strokeStyle = 'rgba(190,200,215,0.18)'
      g.lineWidth = 1
      for (let f = 1; f < 22; f++) {
        const yy = y + (cell * f) / 22
        g.beginPath()
        g.moveTo(x + 2, yy)
        g.lineTo(x + cell - 2, yy)
        g.stroke()
      }
      // two bus bars
      g.fillStyle = 'rgba(205,212,222,0.85)'
      for (const t of [0.3, 0.7]) g.fillRect(x + cell * t - 2, y, 4, cell)
    }
  }
  g.restore()
  // centre hole collar for the antenna post
  g.fillStyle = '#d8dde2'
  g.beginPath()
  g.arc(r, r, size * 0.085, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = '#20252b'
  g.beginPath()
  g.arc(r, r, size * 0.062, 0, Math.PI * 2)
  g.fill()
  return finish(c)
}

/* ------------------------------------------------------------------ */
/* Printed circuit boards                                               */
/* ------------------------------------------------------------------ */
export function pcbTexture(kind: 'main' | 'power' | 'bms' | 'led', w = 1024) {
  const aspect = kind === 'main' ? 42 / 62 : kind === 'power' ? 36 / 54 : kind === 'bms' ? 12 / 36 : 1
  const h = Math.round(w * aspect)
  const [c, g] = canvas(w, h)
  const rand = rng(kind.length * 977 + w)
  const mask = kind === 'led' ? '#e9ebe8' : '#121519'
  const trace = kind === 'led' ? '#d9dcd7' : '#1c2229'
  g.fillStyle = mask
  g.fillRect(0, 0, w, h)

  // copper pours and traces (slightly raised look)
  g.strokeStyle = trace
  g.lineCap = 'round'
  g.lineJoin = 'round'
  for (let i = 0; i < 70; i++) {
    g.lineWidth = 2 + rand() * 5
    let x = rand() * w
    let y = rand() * h
    g.beginPath()
    g.moveTo(x, y)
    for (let s = 0; s < 4; s++) {
      if (rand() > 0.5) x += (rand() - 0.5) * w * 0.4
      else y += (rand() - 0.5) * h * 0.4
      // 45° jogs like real routing
      const d = (rand() - 0.5) * 40
      g.lineTo(x + d, y + d)
      g.lineTo(x, y)
    }
    g.stroke()
  }
  // vias
  for (let i = 0; i < 140; i++) {
    const x = rand() * w
    const y = rand() * h
    g.fillStyle = '#b89a4e'
    g.beginPath()
    g.arc(x, y, 3.2, 0, Math.PI * 2)
    g.fill()
    g.fillStyle = mask
    g.beginPath()
    g.arc(x, y, 1.4, 0, Math.PI * 2)
    g.fill()
  }
  // mounting holes with gold rings
  if (kind !== 'led') {
    const m = w * 0.045
    for (const [x, y] of [
      [m, m],
      [w - m, m],
      [m, h - m],
      [w - m, h - m],
    ]) {
      g.fillStyle = '#c9a75a'
      g.beginPath()
      g.arc(x, y, w * 0.03, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#05070a'
      g.beginPath()
      g.arc(x, y, w * 0.018, 0, Math.PI * 2)
      g.fill()
    }
  }
  // silkscreen
  g.fillStyle = kind === 'led' ? '#3a4048' : 'rgba(235,238,240,0.82)'
  g.font = `600 ${Math.round(w * 0.026)}px "Geist Mono Variable", ui-monospace, monospace`
  const label =
    kind === 'main'
      ? 'SGB-MAIN  rev 0  CONCEPT'
      : kind === 'power'
        ? 'SGB-PWR  rev 0  CONCEPT'
        : kind === 'bms'
          ? 'BATT PROTECT'
          : 'LED RING'
  g.fillText(label, w * 0.06, h - w * 0.03)
  g.strokeStyle = g.fillStyle
  g.lineWidth = 2
  g.strokeRect(w * 0.012, w * 0.012, w - w * 0.024, h - w * 0.024)
  return finish(c)
}

/* ------------------------------------------------------------------ */
/* Laser-etched labels on shield cans                                    */
/* ------------------------------------------------------------------ */
export function canLabel(lines: string[], w = 512, h = 512) {
  const [c, g] = canvas(w, h)
  const grad = g.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, '#cfd4d8')
  grad.addColorStop(1, '#b4bbc1')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(40,46,52,0.75)'
  g.textAlign = 'center'
  lines.forEach((line, i) => {
    g.font = `${i === 0 ? 600 : 500} ${Math.round(h * (i === 0 ? 0.085 : 0.06))}px "Geist Mono Variable", ui-monospace, monospace`
    g.fillText(line, w / 2, h * 0.42 + i * h * 0.11)
  })
  // pin-1 dot
  g.beginPath()
  g.arc(w * 0.1, h * 0.1, w * 0.025, 0, Math.PI * 2)
  g.fill()
  return finish(c)
}

/* ------------------------------------------------------------------ */
/* Product label on the yellow housing                                   */
/* ------------------------------------------------------------------ */
export function housingLabel(w = 1024, h = 640) {
  const [c, g] = canvas(w, h)
  g.clearRect(0, 0, w, h)
  g.fillStyle = 'rgba(18,22,28,0.9)'
  g.textAlign = 'left'
  g.font = `640 ${Math.round(h * 0.15)}px "Instrument Sans Variable", system-ui, sans-serif`
  g.fillText('SMART GPS BUOY', w * 0.04, h * 0.32)
  g.font = `500 ${Math.round(h * 0.075)}px "Geist Mono Variable", ui-monospace, monospace`
  g.fillStyle = 'rgba(18,22,28,0.72)'
  g.fillText('SGB-01  CONCEPT PROTOTYPE', w * 0.04, h * 0.5)
  g.fillText('UTAS MUSCAT  OMAN', w * 0.04, h * 0.62)
  g.fillRect(w * 0.04, h * 0.72, w * 0.5, 4)
  return finish(c)
}

/* ------------------------------------------------------------------ */
/* LED glow pattern for the diffuser band                               */
/* ------------------------------------------------------------------ */
export function ledGlowTexture(leds = 24, w = 2048, h = 64) {
  const [c, g] = canvas(w, h)
  g.fillStyle = '#000'
  g.fillRect(0, 0, w, h)
  const step = w / leds
  for (let i = 0; i < leds; i++) {
    const cx = step * (i + 0.5)
    g.save()
    g.translate(cx, h / 2)
    g.scale(2.6, 1)
    const grad = g.createRadialGradient(0, 0, 0, 0, 0, h * 0.62)
    grad.addColorStop(0, 'rgba(255,255,255,1)')
    grad.addColorStop(0.35, 'rgba(255,255,255,0.75)')
    grad.addColorStop(1, 'rgba(255,255,255,0.12)')
    g.fillStyle = grad
    g.fillRect(-h, -h, h * 2, h * 2)
    g.restore()
  }
  const t = finish(c)
  t.wrapS = THREE.RepeatWrapping
  return t
}

/* ------------------------------------------------------------------ */
/* Moulded plastic micro-texture (used as a subtle bump map)            */
/* ------------------------------------------------------------------ */
export function moldedBump(size = 256) {
  const [c, g] = canvas(size, size)
  const img = g.createImageData(size, size)
  const rand = rng(42)
  for (let i = 0; i < size * size; i++) {
    const v = 118 + rand() * 20
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  const t = finish(c, false)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(6, 3)
  return t
}

/* ------------------------------------------------------------------ */
/* Stripes used to animate signal flow along cables                     */
/* ------------------------------------------------------------------ */
export function flowTexture() {
  const [c, g] = canvas(256, 8)
  g.fillStyle = '#000'
  g.fillRect(0, 0, 256, 8)
  const grad = g.createLinearGradient(0, 0, 256, 0)
  grad.addColorStop(0, 'rgba(255,255,255,0)')
  grad.addColorStop(0.7, 'rgba(255,255,255,0.15)')
  grad.addColorStop(0.92, 'rgba(255,255,255,1)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 256, 8)
  const t = finish(c)
  t.wrapS = THREE.RepeatWrapping
  return t
}
