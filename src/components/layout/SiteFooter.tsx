import { Link } from 'react-router'
import BuoyGlyph from '../common/BuoyGlyph'
import { NAV_ITEMS } from '../../lib/site'

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-abyss pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-14 text-fog">
      <div className="shell grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-center gap-2.5 text-paper">
            <BuoyGlyph className="h-9 w-7" />
            <span className="text-lg font-semibold tracking-[-0.015em]">Smart GPS Buoy</span>
          </div>
          <p className="t-small mt-4 max-w-[46ch]">
            A student innovation concept from the University of Technology and Applied Sciences –
            Muscat, Oman. It is a proposed design and an interactive demonstration, not a tested or
            commercial product.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 md:grid-cols-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="flex min-h-11 items-center text-[0.92rem] text-mist no-underline transition-colors hover:text-paper">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="shell t-small mt-12 flex flex-wrap justify-between gap-3 border-t border-white/[0.06] pt-6">
        <p>Map data on the GPS Map page © OpenStreetMap contributors.</p>
        <p>All positions and telemetry shown on this site are demonstration data.</p>
      </div>
    </footer>
  )
}
