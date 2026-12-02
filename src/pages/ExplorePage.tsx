import BuoyStudio from '../features/buoy/BuoyStudio'
import { usePageMeta } from '../hooks/usePageMeta'

export default function ExplorePage() {
  usePageMeta(
    'Explore the Buoy — interactive engineering studio',
    'Inspect the Smart GPS Buoy concept in 3D: assembled, exploded, cutaway and wiring views, opening housing, day and night lighting, and every proposed internal component.',
  )
  return (
    <div className="flex flex-1 flex-col bg-abyss">
      <BuoyStudio />
    </div>
  )
}
