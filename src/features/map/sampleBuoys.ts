/**
 * Demonstration buoys. These are NOT real devices and the positions are
 * not live. They were chosen 7–12 km off the Muscat coast and checked
 * against a global land/sea mask to make sure each one is in the sea
 * (Gulf of Oman).
 */
export interface SampleBuoy {
  id: string
  label: string
  lat: number
  lng: number
  /** Plain description of the sample location. */
  area: string
}

export const SAMPLE_BUOYS: SampleBuoy[] = [
  { id: 'buoy-01', label: 'Buoy 01', lat: 23.7, lng: 58.56, area: 'Offshore, north of Muttrah' },
  { id: 'buoy-02', label: 'Buoy 02', lat: 23.655, lng: 58.7, area: 'Offshore, east of Muscat' },
  { id: 'buoy-03', label: 'Buoy 03', lat: 23.7, lng: 58.38, area: 'Offshore, north of Al Khuwair' },
]

/**
 * Initial map view: the Muscat coastline, framed so that all three sample
 * buoys and the shore are visible on any screen size.
 */
export const MUSCAT_BOUNDS: [[number, number], [number, number]] = [
  [23.575, 58.35],
  [23.725, 58.73],
]
