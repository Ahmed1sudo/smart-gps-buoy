/**
 * Concept dimensions of the Smart GPS Buoy, in millimetres.
 *
 * The team's prototype reference gives an overall diameter of about 80 mm
 * and an overall height of about 180 mm. These are PRELIMINARY concept
 * dimensions. The internal layout below is a proposed arrangement and has
 * not been checked against the real measurements of any electronic part.
 *
 * Vertical positions are measured from the bottom of the attachment ring
 * (y = 0) to the top of the dome (y = 180).
 */
export const MM = 0.1 // scene units per millimetre (1 unit = 10 mm)

export const DIM = {
  overallDiameter: 80,
  overallHeight: 180,
  housingRadius: 40,
  wall: 2.4,

  ring: { centerY: 12.5, radius: 7.6, wire: 1.7 },
  padEye: { bottom: 17, top: 33, width: 18, thickness: 3, holeY: 21 },
  basePlate: { y: 31.5, radius: 15, thickness: 2.5 },

  lower: { bottom: 33, top: 92, bottomRadius: 22 },
  midSeal: { y: 92.5 },
  upper: { bottom: 92, top: 148 },
  ledBand: { bottom: 137, top: 144.5 },
  bezel: { bottom: 147, top: 154, innerRadius: 34 },
  solar: { y: 152.5, radius: 32.5, thickness: 2 },
  domeSeal: { y: 154.2 },
  dome: { base: 154, top: 180, radius: 35.5 },
  gnss: { mountBottom: 154.5, mountTop: 161, puckBottom: 161, puckTop: 168.5, size: 25 },

  // Interior
  bulkhead: { y: 90, thickness: 3 },
  frame: { bottom: 94, top: 146, ringRadius: 35.4, railRadius: 33.5 },
  powerBoard: { y: 104, w: 54, d: 36 },
  mainBoard: { y: 122, w: 62, d: 42 },
  ledPcb: { y: 140.5, radius: 36.6 },
  battery: { y: 64, cellDiameter: 18.4, cellLength: 65, spacing: 19.4 },
  bms: { y: 78.5 },
} as const

export const mm = (v: number) => v * MM
