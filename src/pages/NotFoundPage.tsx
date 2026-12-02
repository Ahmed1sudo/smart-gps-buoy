import { Link } from 'react-router'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFoundPage() {
  usePageMeta('Page not found', 'This page does not exist on the Smart GPS Buoy website.')
  return (
    <section className="shell flex flex-1 flex-col justify-center py-24">
      <p className="t-mono t-small text-fog">404</p>
      <h1 className="t-display mt-3 max-w-[14ch] text-paper">This page has drifted off.</h1>
      <p className="t-lead mt-5 max-w-[46ch] text-mist">
        The address may be mistyped, or the page may have moved. Head back to the home page or open
        the GPS map.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-primary">
          Go to Home
        </Link>
        <Link to="/map" className="btn btn-secondary">
          Open GPS Map
        </Link>
      </div>
    </section>
  )
}
