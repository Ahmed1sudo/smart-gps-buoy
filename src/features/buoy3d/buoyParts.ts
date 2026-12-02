/**
 * The visible components of the Smart GPS Buoy concept.
 *
 * Descriptions explain the intended purpose of each part in the concept.
 * They are not performance claims: no dimensions, ranges, battery life or
 * ratings have been established for this student project.
 */
export type BuoyPartId =
  | 'gps-antenna'
  | 'transparent-dome'
  | 'solar-panel'
  | 'led-ring'
  | 'housing'
  | 'attachment-ring'

export interface BuoyPart {
  id: BuoyPartId
  name: string
  purpose: string
  /** Swatch colour used in the component selector. */
  swatch: string
  /** Vertical offset (model units) applied in Exploded View. */
  explodeOffset: number
}

export const BUOY_PARTS: BuoyPart[] = [
  {
    id: 'gps-antenna',
    name: 'GPS antenna',
    purpose:
      'Receives signals from navigation satellites so the buoy can work out its own position. It sits at the highest point to give it the clearest view of the sky.',
    swatch: '#f2f5f4',
    explodeOffset: 1.75,
  },
  {
    id: 'transparent-dome',
    name: 'Transparent dome',
    purpose:
      'A clear cover over the top of the buoy. It is meant to keep seawater and spray away from the solar panel and electronics while still letting sunlight through.',
    swatch: '#a8dbe2',
    explodeOffset: 1.2,
  },
  {
    id: 'solar-panel',
    name: 'Solar panel',
    purpose:
      'Collects sunlight to help power the electronics, with the aim of reducing how often the buoy needs to be recharged.',
    swatch: '#1b2b38',
    explodeOffset: 0.68,
  },
  {
    id: 'led-ring',
    name: 'LED ring',
    purpose:
      'A band of lights around the housing, intended to make the buoy easier to spot at dusk, at night or in poor visibility.',
    swatch: '#7fd1c7',
    explodeOffset: 0.3,
  },
  {
    id: 'housing',
    name: 'Protective housing',
    purpose:
      'The bright yellow body. It keeps the buoy afloat, protects the parts inside and makes the buoy easy to see against the water.',
    swatch: '#f5c400',
    explodeOffset: 0,
  },
  {
    id: 'attachment-ring',
    name: 'Metal attachment ring',
    purpose:
      'The lower anchor point. The buoy’s line is tied or clipped here to connect it to the fishing net below.',
    swatch: '#c9ced3',
    explodeOffset: -0.75,
  },
]

export const PART_BY_ID = Object.fromEntries(BUOY_PARTS.map((p) => [p.id, p])) as Record<
  BuoyPartId,
  BuoyPart
>

export type ViewMode = 'assembled' | 'exploded'
export type LightMode = 'day' | 'night'
