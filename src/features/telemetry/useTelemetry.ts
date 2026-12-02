import { useEffect, useState } from 'react'
import { telemetryProvider } from './provider'
import type { BuoyTelemetry } from './types'

export type TelemetryState =
  | { status: 'loading'; buoys: BuoyTelemetry[] }
  | { status: 'ready'; buoys: BuoyTelemetry[] }
  | { status: 'error'; buoys: BuoyTelemetry[]; message: string }

/** Loads buoys from the configured provider and listens for updates if supported. */
export function useTelemetry(): TelemetryState & { isDemo: boolean; source: string } {
  const [state, setState] = useState<TelemetryState>({ status: 'loading', buoys: [] })
  useEffect(() => {
    const ctrl = new AbortController()
    telemetryProvider
      .list(ctrl.signal)
      .then((buoys) => setState({ status: 'ready', buoys }))
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return
        setState({ status: 'error', buoys: [], message: e instanceof Error ? e.message : 'Unknown error' })
      })
    const unsub = telemetryProvider.subscribe?.((buoys) => setState({ status: 'ready', buoys }))
    return () => {
      ctrl.abort()
      unsub?.()
    }
  }, [])
  return { ...state, isDemo: telemetryProvider.isDemo, source: telemetryProvider.label }
}
