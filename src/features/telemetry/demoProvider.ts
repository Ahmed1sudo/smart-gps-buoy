import type { BuoyTelemetry, TelemetryProvider } from './types'

/**
 * Demonstration data. These are NOT real devices. Positions were chosen
 * 7–12 km off the Muscat coast and checked against a global land/sea mask to
 * make sure each one is in the sea (Gulf of Oman). Battery, fix and time
 * values are illustrative samples only.
 */
const SAMPLE_TIME = '2026-12-02T09:30:00+04:00'

export const DEMO_BUOYS: BuoyTelemetry[] = [
  {
    deviceId: 'SGB-DEMO-01',
    label: 'Buoy 01',
    lat: 23.7,
    lng: 58.56,
    area: 'Offshore, north of Muttrah',
    lastUpdate: SAMPLE_TIME,
    connection: 'no-device',
    batteryPercent: 82,
    fix: '3d',
    isDemo: true,
  },
  {
    deviceId: 'SGB-DEMO-02',
    label: 'Buoy 02',
    lat: 23.655,
    lng: 58.7,
    area: 'Offshore, east of Muscat',
    lastUpdate: SAMPLE_TIME,
    connection: 'no-device',
    batteryPercent: 64,
    fix: '3d',
    isDemo: true,
  },
  {
    deviceId: 'SGB-DEMO-03',
    label: 'Buoy 03',
    lat: 23.7,
    lng: 58.38,
    area: 'Offshore, north of Al Khuwair',
    lastUpdate: SAMPLE_TIME,
    connection: 'no-device',
    batteryPercent: 47,
    fix: '2d',
    isDemo: true,
  },
]

export const demoProvider: TelemetryProvider = {
  id: 'demo',
  label: 'Demonstration data',
  isDemo: true,
  async list() {
    return DEMO_BUOYS
  },
}
