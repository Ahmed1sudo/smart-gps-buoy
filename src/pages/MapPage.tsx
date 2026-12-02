import GpsMapDashboard from '../features/map/GpsMapDashboard'
import { usePageMeta } from '../hooks/usePageMeta'

export default function MapPage() {
  usePageMeta(
    'GPS Map — sample buoy positions off Muscat',
    'A demonstration marine tracking map with three sample buoy positions off the Muscat coast, manual coordinate entry and copyable coordinates. Demo data only; no live device is connected.',
  )
  return (
    <div className="flex flex-1 flex-col bg-abyss">
      <GpsMapDashboard />
    </div>
  )
}
