import { demoProvider } from './demoProvider'
import { createHttpProvider } from './httpProvider'
import type { TelemetryProvider } from './types'

/**
 * The single place that decides where buoy data comes from.
 * With no configuration (the default, and the current deployment), the
 * demonstration provider is used.
 */
const apiUrl = import.meta.env.VITE_TELEMETRY_API_URL as string | undefined

export const telemetryProvider: TelemetryProvider = apiUrl ? createHttpProvider(apiUrl) : demoProvider
