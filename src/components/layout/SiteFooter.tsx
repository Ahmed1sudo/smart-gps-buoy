import { Link } from 'react-router'
import BuoyGlyph from '../common/BuoyGlyph'
import { NAV_ITEMS } from '../../lib/site'

export default function SiteFooter() {
  return (
    <footer className="relative border-t border-mist/15 bg-abyss pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-14 text-mist">
      <div className="mx-auto grid max-w-[110rem] gap-10 px-5 md:grid-cols-[1.4fr_1fr] md:px-8">
        <div>
          <div className="flex items-center gap-3 text-foam">
            <BuoyGlyph className="h-11 w-8" />
            <span className="type-heading text-xl">Smart GPS Buoy</span>
          </div>
          <p className="mt-5 max-w-[46ch] font-serif text-[1.02rem] leading-relaxed">
            A student innovation concept from the University of Technology and Applied Sciences –
            Muscat, Oman. It is an idea and an interactive demonstration, not a tested or commercial
            product.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 md:grid-cols-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="type-label flex min-h-11 items-center text-[0.95rem] text-mist no-underline transition-colors hover:text-buoy"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mx-auto mt-12 flex max-w-[110rem] flex-wrap justify-between gap-3 px-5 text-sm md:px-8">
        <p>Map data on the GPS Map page © OpenStreetMap contributors.</p>
        <p>Sample buoy positions are demonstration data only.</p>
      </div>
    </footer>
  )
}
