import type { BuoyTelemetry, TelemetryProvider } from './types'

/**
 * Example provider for a future backend. NOT used unless
 * VITE_TELEMETRY_API_URL is set (see README → "Connecting real GPS data").
 *
 * Expected response of GET {baseUrl}/buoys:
 *   [{ "deviceId": "SGB-001", "label": "Buoy 01", "lat": 23.7, "lng": 58.56,
 *      "lastUpdate": "2026-12-02T09:30:00Z", "connection": "online",
 *      "batteryPercent": 80, "fix": "3d" }, ...]
 *
 * Authentication, rate limiting and validation belong on the server.
 * Never put secret keys in this frontend code.
 */
export function createHttpProvider(baseUrl: string): TelemetryProvider {
  const url = `${baseUrl.replace(/\/$/, '')}/buoys`
  return {
    id: 'http',
    label: 'Live backend',
    isDemo: false,
    async list(signal) {
      const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(`Telemetry request failed (${res.status})`)
      const data = (await res.json()) as Partial<BuoyTelemetry>[]
      return data
        .filter((d) => typeof d.lat === 'number' && typeof d.lng === 'number' && d.deviceId)
        .map((d) => ({
          deviceId: String(d.deviceId),
          label: d.label ?? String(d.deviceId),
          lat: d.lat as number,
          lng: d.lng as number,
          area: d.area,
          lastUpdate: d.lastUpdate ?? null,
          connection: d.connection ?? 'offline',
          batteryPercent: typeof d.batteryPercent === 'number' ? d.batteryPercent : null,
          fix: d.fix ?? null,
          isDemo: false,
        }))
    },
  }
}
