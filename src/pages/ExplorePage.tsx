import BuoyViewer from '../features/buoy3d/BuoyViewer'
import { usePageMeta } from '../hooks/usePageMeta'

export default function ExplorePage() {
  usePageMeta(
    'Explore the Buoy — interactive 3D model',
    'Rotate, zoom and take apart a 3D concept model of the Smart GPS Buoy. Switch between assembled and exploded views, day and night, and learn what each component does.',
  )
  return (
    <div className="flex flex-1 flex-col bg-abyss lg:min-h-[calc(100svh-4rem)]">
      <BuoyViewer />
    </div>
  )
}
