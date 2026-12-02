import { Link } from 'react-router'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta('Page not found', 'This page does not exist on the Smart GPS Buoy website.')
  return (
    <section className="mx-auto flex w-full max-w-[110rem] flex-1 flex-col justify-center px-5 py-24 md:px-8">
      <h1 className="type-display max-w-[14ch] text-[clamp(2.4rem,7vw,5rem)] text-foam">
        This page has drifted off.
      </h1>
      <p className="prose-field mt-5 text-mist">
        The address may be mistyped, or the page may have moved. Head back to the home page or open
        the GPS map.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-buoy">
          Go to Home
        </Link>
        <Link to="/map" className="btn btn-line">
          Open GPS Map
        </Link>
      </div>
    </section>
  )
}
