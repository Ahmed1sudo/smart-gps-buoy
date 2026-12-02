import type { MeshId } from './parts'

/**
 * Conceptual wiring of the proposed electronics.
 *
 * This shows how parts are intended to be connected, so visitors can follow
 * power and data through the buoy. It is NOT a verified electrical schematic:
 * no pin assignments, voltages, currents or connector part numbers are implied.
 *
 * Each point is anchored to a mesh, so cables stretch and follow their parts
 * in Exploded View and when the housing is opened. Coordinates are in mm in
 * the assembled position.
 */
export type WireKind = 'power' | 'ground' | 'data' | 'rf'

export interface WirePoint {
  at: MeshId
  p: [number, number, number]
}

export interface Wire {
  id: string
  name: string
  kind: WireKind
  from: string
  to: string
  purpose: string
  /** Direction of flow for the signal animation: 1 = from→to, 0 = both ways. */
  flow: 1 | 0
  /** Drawn as a printed-circuit trace rather than a loose cable. */
  onBoard?: boolean
  points: WirePoint[]
}

export const WIRE_KIND_LABEL: Record<WireKind, string> = {
  power: 'Positive power',
  ground: 'Ground (return)',
  data: 'Data and control',
  rf: 'Antenna (RF coaxial)',
}

export const WIRE_COLOR: Record<WireKind, string> = {
  power: '#e5533c',
  ground: '#8b939b',
  data: '#3fa9f5',
  rf: '#c9a44c',
}

/** Realistic insulation colours used outside Wiring mode. */
export const WIRE_NATURAL: Record<WireKind, string> = {
  power: '#b3261e',
  ground: '#151719',
  data: '#e8e6df',
  rf: '#6f757b',
}

const solarPath = (dx: number): WirePoint[] => [
  { at: 'solar-panel', p: [-7 + dx, 151.2, 6] },
  { at: 'solar-panel', p: [-10 + dx, 149.5, 10] },
  { at: 'internal-frame', p: [-13 + dx, 143, 21] },
  { at: 'internal-frame', p: [-14 + dx, 128, 24] },
  { at: 'power-board', p: [-17 + dx, 113, 19] },
  { at: 'power-board', p: [-21 + dx, 107.5, 13.5] },
]

const batteryPath = (dx: number): WirePoint[] => [
  { at: 'bms', p: [-19 + dx, 80.5, -6] },
  { at: 'bms', p: [-16 + dx, 84, -13] },
  { at: 'body-seal', p: [-12 + dx, 90.5, -18] },
  { at: 'internal-frame', p: [-14 + dx, 97, -18] },
  { at: 'power-board', p: [-19 + dx, 103, -15] },
  { at: 'power-board', p: [-21 + dx, 107.5, -13.5] },
]

const supplyPath = (dz: number): WirePoint[] => [
  { at: 'power-board', p: [21, 107.5, 13.5 + dz] },
  { at: 'power-board', p: [25, 111, 11 + dz] },
  { at: 'internal-frame', p: [29, 114, 2 + dz] },
  { at: 'internal-frame', p: [27.5, 119.5, -11 + dz] },
  { at: 'main-board', p: [18, 125.5, -17 + dz] },
  { at: 'main-board', p: [14 + dz * 0.6, 125, -18] },
]

const ledPath = (dz: number): WirePoint[] => [
  { at: 'main-board', p: [-25 + dz * 0.6, 125, -18] },
  { at: 'main-board', p: [-28, 126.5, -17 + dz] },
  { at: 'internal-frame', p: [-31.5, 131, -15 + dz] },
  { at: 'internal-frame', p: [-33, 136, -13 + dz] },
  { at: 'led-pcb', p: [-34, 139.2, -11.5 + dz] },
]

export const WIRES: Wire[] = [
  // ---------------------- Solar → charge controller ----------------------
  {
    id: 'solar-pos',
    name: 'Solar positive',
    kind: 'power',
    from: 'Solar panel',
    to: 'Solar charge controller',
    purpose: 'Carries energy from the solar cells down to the charge controller on the power board.',
    flow: 1,
    points: solarPath(0),
  },
  {
    id: 'solar-gnd',
    name: 'Solar ground',
    kind: 'ground',
    from: 'Solar panel',
    to: 'Solar charge controller',
    purpose: 'Return path that completes the solar charging circuit.',
    flow: 1,
    points: solarPath(1.6),
  },

  // ---------------------- Battery ↔ power board ----------------------
  {
    id: 'bat-pos',
    name: 'Battery positive',
    kind: 'power',
    from: 'Battery (through protection circuit)',
    to: 'Power board',
    purpose: 'Charges the battery from the controller during the day, and feeds the regulator from the battery at night. Passes through the sealed bulkhead grommet.',
    flow: 0,
    points: batteryPath(0),
  },
  {
    id: 'bat-gnd',
    name: 'Battery ground',
    kind: 'ground',
    from: 'Battery (through protection circuit)',
    to: 'Power board',
    purpose: 'Battery return path through the bulkhead grommet.',
    flow: 0,
    points: batteryPath(1.6),
  },
  {
    id: 'bus',
    name: 'Battery bus (on power board)',
    kind: 'power',
    from: 'Solar charge controller and battery',
    to: 'Voltage regulator',
    purpose: 'A copper trace on the power board that links the battery side of the charge controller to the input of the regulator.',
    flow: 1,
    onBoard: true,
    points: [
      { at: 'power-board', p: [-12, 106.2, -6] },
      { at: 'power-board', p: [-2, 106.6, -2] },
      { at: 'power-board', p: [10, 106.2, 2] },
    ],
  },

  // ---------------------- Regulated supply → main board ----------------------
  {
    id: 'sys-pos',
    name: 'Regulated supply',
    kind: 'power',
    from: 'Voltage regulator',
    to: 'Main board',
    purpose: 'Steady supply for the ESP32 and the LTE/GNSS module. The modem draws short bursts of current when it transmits.',
    flow: 1,
    points: supplyPath(0),
  },
  {
    id: 'sys-gnd',
    name: 'Supply ground',
    kind: 'ground',
    from: 'Main board',
    to: 'Power board',
    purpose: 'Common ground between the two boards.',
    flow: 1,
    points: supplyPath(1.6),
  },
  {
    id: 'sense',
    name: 'Battery level sense',
    kind: 'data',
    from: 'Power board',
    to: 'ESP32',
    purpose: 'Lets the controller read the battery level so it can report it and save energy when the battery is low.',
    flow: 1,
    points: supplyPath(3.2),
  },

  // ---------------------- LED ring ----------------------
  {
    id: 'led-pos',
    name: 'LED supply',
    kind: 'power',
    from: 'Main board',
    to: 'LED ring board',
    purpose: 'Power for the LEDs, switched by a driver on the main board.',
    flow: 1,
    points: ledPath(0),
  },
  {
    id: 'led-ctrl',
    name: 'LED control',
    kind: 'data',
    from: 'ESP32',
    to: 'LED ring board',
    purpose: 'On/off or blink signal so the light can be used only when needed, for example at night.',
    flow: 1,
    points: ledPath(1.6),
  },
  {
    id: 'led-gnd',
    name: 'LED ground',
    kind: 'ground',
    from: 'LED ring board',
    to: 'Main board',
    purpose: 'Return path for the LED ring.',
    flow: 1,
    points: ledPath(3.2),
  },

  // ---------------------- Antennas ----------------------
  {
    id: 'gnss-rf',
    name: 'GPS antenna cable',
    kind: 'rf',
    from: 'GPS / GNSS antenna',
    to: 'GNSS receiver (LTE/GNSS module)',
    purpose: 'Thin coaxial cable carrying the very weak satellite signals from the antenna to the receiver.',
    flow: 1,
    points: [
      { at: 'gnss-antenna', p: [0, 156, 0] },
      { at: 'gnss-antenna', p: [0.5, 152, 1.5] },
      { at: 'internal-frame', p: [-5, 144, 9] },
      { at: 'internal-frame', p: [-11, 134, 16] },
      { at: 'main-board', p: [-19, 127.5, 18] },
      { at: 'main-board', p: [-22, 125.2, 18] },
    ],
  },
  {
    id: 'lte-rf',
    name: 'LTE antenna cable',
    kind: 'rf',
    from: 'LTE antenna',
    to: '4G LTE modem (LTE/GNSS module)',
    purpose: 'Coaxial cable between the modem and its antenna. Signals travel both ways: sending positions and receiving network replies.',
    flow: 0,
    points: [
      { at: 'lte-antenna', p: [-15, 125, -28] },
      { at: 'lte-antenna', p: [-17, 127, -24] },
      { at: 'internal-frame', p: [-24, 129, -8] },
      { at: 'main-board', p: [-20, 128, 10] },
      { at: 'main-board', p: [-14, 125.2, 18] },
    ],
  },

  // ---------------------- On-board data ----------------------
  {
    id: 'uart',
    name: 'Controller ↔ modem data link',
    kind: 'data',
    from: 'ESP32',
    to: 'LTE/GNSS module',
    purpose: 'Serial data link on the main board: the ESP32 asks the module for the position and passes it messages to send.',
    flow: 0,
    onBoard: true,
    points: [
      { at: 'main-board', p: [9, 124.2, 6] },
      { at: 'main-board', p: [5, 125.2, 6] },
      { at: 'main-board', p: [1.5, 124.2, 6] },
    ],
  },
  {
    id: 'sim-link',
    name: 'SIM link',
    kind: 'data',
    from: 'SIM card',
    to: 'LTE modem',
    purpose: 'Board traces that let the modem read the SIM so it can register on the mobile network.',
    flow: 0,
    onBoard: true,
    points: [
      { at: 'main-board', p: [-6, 120.6, 3] },
      { at: 'main-board', p: [-6, 119.8, 10] },
      { at: 'main-board', p: [-10, 120.6, 14] },
    ],
  },
]

export const WIRE_BY_ID = Object.fromEntries(WIRES.map((w) => [w.id, w])) as Record<string, Wire>
