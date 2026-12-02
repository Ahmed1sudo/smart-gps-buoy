import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import BuoyGlyph from '../common/BuoyGlyph'
import { NAV_ITEMS } from '../../lib/site'

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const menuButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  // Close the mobile menu whenever the route changes
  useEffect(() => setOpen(false), [pathname])

  // Lock page scroll, handle Escape and keep focus inside the open menu
  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const firstLink = panel.current?.querySelector<HTMLElement>('a, button')
    firstLink?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
        return
      }
      if (e.key !== 'Tab' || !panel.current) return
      const focusable = [
        menuButton.current,
        ...panel.current.querySelectorAll<HTMLElement>('a, button'),
      ].filter(Boolean) as HTMLElement[]
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    const onResize = () => {
      if (window.matchMedia('(min-width: 60rem)').matches) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <header className="sticky top-0 z-[1100] bg-abyss/95 pt-[env(safe-area-inset-top)] backdrop-blur supports-[backdrop-filter]:bg-abyss/85">
      <div className="mx-auto flex h-16 max-w-[110rem] items-center justify-between gap-4 px-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] md:px-8">
        <Link
          to="/"
          className="group flex min-h-11 items-center gap-2.5 text-foam no-underline"
          aria-label="Smart GPS Buoy, home"
        >
          <BuoyGlyph className="h-9 w-7 transition-transform duration-300 group-hover:-translate-y-0.5" />
          <span className="type-heading text-[1.05rem] leading-none sm:text-lg">
            Smart GPS Buoy
          </span>
        </Link>

        <nav aria-label="Main" className="hidden nav:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `type-label relative flex min-h-11 items-center px-3.5 text-[0.95rem] no-underline transition-colors duration-200 after:absolute after:inset-x-3.5 after:bottom-1.5 after:h-[3px] after:origin-left after:rounded-full after:bg-buoy after:transition-transform after:duration-300 ${
                      isActive
                        ? 'text-foam after:scale-x-100'
                        : 'text-mist after:scale-x-0 hover:text-foam hover:after:scale-x-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={menuButton}
          type="button"
          className="relative -mr-2 flex h-12 w-12 items-center justify-center rounded-full text-foam hover:bg-foam/10 nav:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true" className="relative block h-4 w-6">
            <span
              className={`absolute left-0 h-[2.5px] w-6 rounded bg-current transition-transform duration-300 ${open ? 'top-[7px] rotate-45' : 'top-0'}`}
            />
            <span
              className={`absolute left-0 top-[7px] h-[2.5px] w-6 rounded bg-current transition-opacity duration-200 ${open ? 'opacity-0' : 'opacity-100'}`}
            />
            <span
              className={`absolute left-0 h-[2.5px] w-6 rounded bg-current transition-transform duration-300 ${open ? 'top-[7px] -rotate-45' : 'top-[14px]'}`}
            />
          </span>
        </button>
      </div>

      {/* Mobile menu. The header's backdrop blur makes it the containing block
          for this fixed panel, so the panel gets an explicit height. */}
      <div
        id="mobile-menu"
        ref={panel}
        hidden={!open}
        className="fixed inset-x-0 top-[calc(4rem+env(safe-area-inset-top))] h-[calc(100dvh_-_4rem_-_env(safe-area-inset-top))] overflow-y-auto overscroll-contain bg-abyss nav:hidden"
      >
        <nav aria-label="Main mobile" className="flex min-h-full flex-col px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-6">
          <ul className="flex flex-col">
            {NAV_ITEMS.map((item, i) => (
              <li key={item.to} className="border-b border-mist/15">
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  style={{ animationDelay: `${i * 45}ms` }}
                  className={({ isActive }) =>
                    `anim-rise type-heading flex min-h-[4rem] items-center justify-between gap-4 text-[clamp(1.6rem,7vw,2.4rem)] no-underline ${
                      isActive ? 'text-buoy' : 'text-foam'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="type-label text-sm font-semibold text-mist">You are here</span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <p className="mt-auto pt-10 font-serif text-base leading-relaxed text-mist">
            A student innovation concept from the University of Technology and Applied Sciences,
            Muscat.
          </p>
        </nav>
      </div>
    </header>
  )
}
