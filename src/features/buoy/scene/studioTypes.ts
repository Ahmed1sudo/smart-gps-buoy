import type { InventoryId, MeshId } from '../model/parts'
import type { WireKind } from '../model/wiring'

export type ViewMode = 'assembled' | 'exploded' | 'cutaway' | 'wiring'
export type LightMode = 'day' | 'night'
export type Quality = 'high' | 'low'

export type Selection = { type: 'part'; id: InventoryId } | { type: 'wire'; id: string } | null

export interface StudioState {
  mode: ViewMode
  light: LightMode
  /** Housing opened (ignored in Exploded View, where everything is separated). */
  open: boolean
  /** Cutaway depth, 0 (closed) to 1 (deepest section). */
  cut: number
  /** Animate power and data flowing through the wiring. */
  flow: boolean
  /** Wire categories hidden from the legend filter. */
  hiddenKinds: WireKind[]
  selected: Selection
}

/** Parts that are cut by the section plane in Cutaway mode. */
export const SECTIONED: MeshId[] = [
  'dome',
  'bezel',
  'upper-housing',
  'led-diffuser',
  'lower-housing',
  'dome-seal',
  'body-seal',
  'internal-frame',
]

/** Parts drawn as see-through shells in Wiring mode. */
export const GHOSTED_IN_WIRING: MeshId[] = [
  'dome',
  'bezel',
  'upper-housing',
  'led-diffuser',
  'lower-housing',
  'dome-seal',
  'body-seal',
  'internal-frame',
  'mount-bracket',
  'attachment-ring',
]
