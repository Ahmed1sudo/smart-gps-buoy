import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import ErrorBoundary from '../../components/common/ErrorBoundary'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { detectQuality, isSoftwareRenderer, isWebGLAvailable } from '../buoy/scene/capabilities'
import { heroLayout } from './heroLayout'

const HeroScene = lazy(() => import('./HeroScene'))


/**
 * Cinematic waterline hero. A still poster (rendered from the same scene)
 * appears instantly; the live WebGL scene fades in over it when ready.
 */
export default function Hero() {
  const reducedMotion = useReducedMotion()
  // Live scene only with hardware-accelerated WebGL; otherwise the still poster stays
  const [webgl] = useState(() => isWebGLAvailable() && !isSoftwareRenderer())
  const [quality] = useState(detectQuality)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(true)
  const [pageVisible, setPageVisible] = useState(true)
  const [mountScene, setMountScene] = useState(false)
  const [split, setSplit] = useState(0.56)
  const ref = useRef<HTMLElement>(null)
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
  const posterOnly = !!params?.has('poster')
  // ?clean hides the copy (used to capture the poster image from the live scene)
  const clean = !!params?.has('clean')

  // Pause rendering when the hero is scrolled away or the tab is hidden
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.02 })
    io.observe(el)
    const ro = new ResizeObserver(() => setSplit(heroLayout(el.clientWidth, el.clientHeight).split))
    ro.observe(el)
    const onVis = () => setPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  // Load the 3D scene after the first paint so text and poster appear first
  useEffect(() => {
    if (!webgl || posterOnly) return
    const id = window.setTimeout(() => setMountScene(true), 120)
    return () => window.clearTimeout(id)
  }, [webgl, posterOnly])

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate h-[max(42rem,min(calc(100svh_-_4rem),68rem))] overflow-hidden bg-[#0b3442] landscape:max-md:h-[max(34rem,calc(100svh_-_4rem))]"
    >
      {/* Poster (instant, and the fallback without WebGL) */}
      <picture>
        <source media="(max-aspect-ratio: 4/5)" srcSet="/hero/hero-tall.webp" type="image/webp" />
        <source srcSet="/hero/hero-wide.webp" type="image/webp" />
        <img
          src="/hero/hero-wide.jpg"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      </picture>

      {mountScene && (
        <div className={`absolute inset-0 -z-10 transition-opacity duration-[1200ms] ${ready ? 'opacity-100' : 'opacity-0'}`}>
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <HeroScene q={quality} animate={!reducedMotion} running={visible && pageVisible} onReady={() => setReady(true)} />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}

      {/* Meniscus highlight along the split */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -z-[5] h-px -translate-y-1/2 bg-gradient-to-r from-white/10 via-white/50 to-white/15 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
        style={{ top: `${split * 100}%` }}
      />

      {/* Legibility gradients */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-[4] data-[clean=true]:hidden h-[38%] bg-gradient-to-b from-[#0e2a44]/55 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-[4] h-[46%] bg-gradient-to-t from-[#031119]/85 via-[#031119]/35 to-transparent" />

      <div className={`shell relative flex h-full flex-col ${clean ? 'invisible' : ''}`}>
        <div className="pt-[clamp(2.25rem,8vh,6.5rem)] md:max-w-[min(46rem,58%)]">
          <h1 id="hero-title" className="reveal t-display text-paper [text-shadow:0_2px_30px_rgb(10_30_50/0.35)]">
            Lost nets don’t
            <br />
            stop fishing.
          </h1>
        </div>

        <div className="mt-auto pb-[clamp(1.5rem,5vh,3rem)]">
          <div className="max-w-[34rem] md:max-w-[min(34rem,48%)]">
            <p className="reveal t-lead text-paper/90" style={{ animationDelay: '150ms' }}>
              Lost fishing gear keeps trapping marine life. Smart GPS Buoy is our concept for a
              floating marker that knows where a net is, so it can be found and brought back.
            </p>
            <div className="reveal mt-6 flex flex-wrap gap-3" style={{ animationDelay: '280ms' }}>
              <Link to="/explore" className="btn btn-primary">
                Explore the Buoy
              </Link>
              <Link to="/map" className="btn btn-secondary">
                Open GPS Map
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
