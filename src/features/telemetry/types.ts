/**
 * Telemetry model for Smart GPS Buoy devices.
 *
 * The website reads buoy data only through a TelemetryProvider. Today the
 * provider is the demonstration provider (sample data, clearly labelled).
 * A future backend can be connected by implementing the same interface,
 * without changing the map or dashboard components.
 */

/** Link status as reported by the backend. */
export type ConnectionStatus = 'online' | 'stale' | 'offline' | 'no-device'

/** GNSS fix quality of the last report. */
export type FixStatus = 'no-fix' | '2d' | '3d'

export interface BuoyTelemetry {
  /** Stable device identifier, e.g. printed on the buoy. */
  deviceId: string
  /** Short human-friendly name. */
  label: string
  /** Last known position (WGS84 decimal degrees). */
  lat: number
  lng: number
  /** Optional description of the area. */
  area?: string
  /** ISO-8601 time of the last report, or null if unknown. */
  lastUpdate: string | null
  connection: ConnectionStatus
  /** Battery state of charge, 0–100, or null if not reported. */
  batteryPercent: number | null
  fix: FixStatus | null
  /** True for sample data that does not come from a real device. */
  isDemo: boolean
}

export interface TelemetryProvider {
  id: string
  /** Shown in the dashboard as the data source. */
  label: string
  /** When true, the dashboard shows the demonstration notice. */
  isDemo: boolean
  /** Fetch the latest known state of every buoy. */
  list(signal?: AbortSignal): Promise<BuoyTelemetry[]>
  /** Optional push updates. Returns an unsubscribe function. */
  subscribe?(onUpdate: (buoys: BuoyTelemetry[]) => void): () => void
}
