import { Link } from 'react-router'
import BuoyAtWaterline from '../components/illustrations/BuoyAtWaterline'
import { CoastRidge, WaveStrip } from '../components/illustrations/SeaSurface'
import ChevronCircle from '../components/common/ChevronCircle'
import { usePageMeta } from '../hooks/usePageMeta'

const PARTICLES = [
  [8, 22, 3], [14, 61, 2], [22, 38, 2.5], [31, 80, 2], [37, 18, 1.8], [44, 55, 2.6],
  [52, 72, 1.8], [58, 30, 2.2], [66, 88, 2], [73, 46, 1.6], [81, 66, 2.4], [88, 26, 2],
  [93, 78, 1.8], [4, 90, 2.2],
] as const

function WaterlineHero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate h-[max(44rem,min(calc(100svh_-_4rem),70rem))] overflow-hidden [--bw:clamp(8.75rem,40vw,11rem)] [--wl:46%] sm:h-[max(40rem,min(calc(100svh_-_4rem),70rem))] sm:[--bw:clamp(18rem,44vw,26rem)] sm:[--wl:50%] lg:[--bw:clamp(24rem,33vw,40rem)] 3xl:[--bw:44rem]"
    >
      {/* ---------- Above water: sky, Hajar ridge, sea surface ---------- */}
      <div
        className="absolute inset-x-0 top-0 -z-10 h-[var(--wl)]"
        style={{ background: 'linear-gradient(180deg,#a9cad2 0%,#cfe0df 48%,#e6ece6 78%,#d7e3df 100%)' }}
        aria-hidden="true"
      >
        <div
          className="absolute right-[12%] top-[14%] h-40 w-40 rounded-full opacity-70 blur-2xl"
          style={{ background: 'radial-gradient(circle,#fff6d8 0%,rgba(255,246,216,0) 70%)' }}
        />
        <CoastRidge className="absolute inset-x-0 bottom-[clamp(1.75rem,6vh,4rem)] h-[clamp(3.5rem,11vh,8rem)] w-full" />
        <div
          className="absolute inset-x-0 bottom-0 h-[clamp(1.75rem,6vh,4rem)]"
          style={{ background: 'linear-gradient(180deg,#5a9aa3 0%,#2f7f8c 100%)' }}
        />
      </div>

      {/* ---------- Below water ---------- */}
      <div
        className="absolute inset-x-0 bottom-0 top-[var(--wl)] -z-10 overflow-hidden"
        style={{ background: 'linear-gradient(180deg,#0f5a6b 0%,#0a4258 34%,#06293b 70%,#04202f 100%)' }}
        aria-hidden="true"
      >
        <svg className="anim-rays absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
          <defs>
            <linearGradient id="ray" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d8f3ee" stopOpacity=".22" />
              <stop offset="1" stopColor="#d8f3ee" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="18,0 26,0 14,100 2,100" fill="url(#ray)" />
          <polygon points="46,0 50,0 44,100 36,100" fill="url(#ray)" />
          <polygon points="70,0 77,0 72,100 60,100" fill="url(#ray)" />
        </svg>
        {PARTICLES.map(([x, y, r], i) => (
          <span
            key={i}
            className="absolute rounded-full bg-seafoam/40"
            style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2 }}
          />
        ))}
      </div>

      {/* ---------- Waterline ---------- */}
      <WaveStrip
        className="absolute inset-x-0 top-[calc(var(--wl)-0.875rem)] -z-10 h-7"
        surface="#2f7f8c"
        depth="#0f5a6b"
      />

      {/* ---------- The buoy, straddling the waterline ---------- */}
      <div
        className="pointer-events-none absolute -z-10 w-[var(--bw)] right-[-0.75rem] sm:right-[2vw] lg:right-[6vw] 3xl:right-[14vw]"
        style={{ top: 'calc(var(--wl) - var(--bw) * 0.5167)' }}
      >
        <div className="anim-bob">
          <BuoyAtWaterline className="hidden h-auto w-full lg:block" annotations />
          <BuoyAtWaterline className="block h-auto w-full lg:hidden" />
        </div>
      </div>

      {/* ---------- Copy ---------- */}
      <div className="relative mx-auto flex h-full max-w-[110rem] flex-col px-5 md:px-8">
        <div className="flex h-[var(--wl)] flex-col pt-[clamp(2rem,7vh,6rem)]">
          <h1
            id="hero-title"
            className="type-display anim-rise max-w-[11ch] text-[clamp(2.55rem,10.5vw,4rem)] text-ink sm:max-w-[12ch] sm:text-[clamp(3.6rem,8.4vw,6.2rem)] lg:max-w-[13ch] lg:text-[clamp(4.6rem,6.6vw,8.75rem)]"
          >
            Lost nets don’t stop fishing.
          </h1>
        </div>

        <div className="flex flex-1 flex-col pt-[3.4rem] sm:pt-[clamp(2.25rem,6vh,4.5rem)]">
          <p
            className="anim-rise max-w-[34ch] font-serif text-[clamp(1.02rem,3.9vw,1.3rem)] leading-[1.6] text-foam [text-shadow:0_1px_12px_rgb(4_32_47/0.9)] sm:max-w-[38ch] lg:max-w-[42ch]"
            style={{ animationDelay: '120ms' }}
          >
            A fishing net lost at sea keeps trapping fish, turtles and other marine life. This is
            called <em>ghost fishing</em>. We are exploring a floating GPS buoy that marks the net,
            so lost gear can be found and brought back.
          </p>
          <div
            className="anim-rise mt-7 flex flex-wrap gap-3"
            style={{ animationDelay: '220ms' }}
          >
            <Link to="/explore" className="btn btn-buoy">
              Explore the Buoy
            </Link>
            <Link to="/map" className="btn btn-line bg-abyss/30">
              Open GPS Map
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

const FIELD_NOTES = [
  {
    title: 'How nets go missing',
    body: 'Storms, strong currents, snagging on rocks and passing vessels can all separate a net from the boat that set it.',
  },
  {
    title: 'What a lost net keeps doing',
    body: 'It goes on catching fish, crabs, turtles and seabirds, and can drag across reefs and the seabed as it drifts.',
  },
  {
    title: 'Why it is rarely recovered',
    body: 'Once a net sinks or drifts out of sight, there is usually no reliable way to know where it ended up.',
  },
]

const DESTINATIONS = [
  { to: '/explore', title: 'Explore the Buoy', body: 'Turn, zoom and take apart the 3D concept model, part by part.' },
  { to: '/how-it-works', title: 'How It Works', body: 'Three steps, from attaching the buoy to bringing the net home.' },
  { to: '/map', title: 'GPS Map', body: 'Try the map with sample buoy positions off the Muscat coast.' },
  { to: '/about', title: 'About Us', body: 'Who we are and why we started working on lost fishing gear.' },
]

export default function HomePage() {
  usePageMeta(
    'Smart GPS Buoy — Helping recover lost fishing nets',
    'A student innovation concept from UTAS Muscat: a floating GPS buoy that marks fishing nets so lost gear can be found and recovered, reducing ghost fishing.',
  )

  return (
    <>
      <WaterlineHero />

      <section aria-labelledby="problem-title" className="on-light bg-foam text-ink">
        <div className="mx-auto grid max-w-[110rem] gap-x-16 gap-y-10 px-5 py-[clamp(4rem,10vw,8rem)] md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div>
            <h2 id="problem-title" className="type-heading max-w-[16ch] text-[clamp(2rem,4.6vw,3.6rem)]">
              Gone from the boat, still in the water.
            </h2>
            <p className="prose-field mt-6 text-ink/80">
              Ghost fishing happens quietly, out of sight. A single lost net can go on working long
              after anyone remembers it. Finding it is the first step to stopping it.
            </p>
          </div>
          <ol className="relative grid gap-0 border-l-2 border-teal/30 pl-7 sm:pl-10">
            {FIELD_NOTES.map((note) => (
              <li key={note.title} className="py-5 first:pt-0 last:pb-0">
                <h3 className="type-heading relative text-[clamp(1.2rem,2.2vw,1.5rem)]">
                  <span
                    className="absolute -left-[calc(1.75rem+7px)] top-[0.35em] h-3 w-3 rounded-full bg-teal ring-4 ring-foam sm:-left-[calc(2.5rem+7px)]"
                    aria-hidden="true"
                  />
                  {note.title}
                </h3>
                <p className="mt-2 max-w-[52ch] font-serif text-[1.08rem] leading-relaxed text-ink/80">
                  {note.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="idea-title" className="relative overflow-hidden bg-deep">
        <div className="mx-auto max-w-[110rem] px-5 py-[clamp(4rem,9vw,7.5rem)] md:px-8">
          <h2 id="idea-title" className="type-display max-w-[18ch] text-[clamp(2.1rem,5.6vw,4.75rem)] text-foam">
            Give every net a marker that knows where it is.
          </h2>
          <p className="prose-field mt-6 text-mist">
            Our concept is a small yellow buoy that floats above the net it is tied to. It carries a
            GPS receiver, a solar panel and an LED ring, so the net’s position can be reported and
            the buoy can be spotted on the water.
          </p>

          <nav aria-label="Explore the project" className="mt-12 border-t border-mist/20">
            <ul>
              {DESTINATIONS.map((d) => (
                <li key={d.to} className="border-b border-mist/20">
                  <Link
                    to={d.to}
                    className="group relative grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-6 text-foam no-underline md:grid-cols-[minmax(0,22rem)_1fr_auto] md:py-7"
                  >
                    <span className="type-heading text-[clamp(1.45rem,3vw,2.2rem)] transition-colors group-hover:text-buoy">
                      {d.title}
                    </span>
                    <span className="col-start-1 row-start-2 font-serif text-[1.05rem] text-mist md:col-start-2 md:row-start-1">
                      {d.body}
                    </span>
                    <ChevronCircle className="col-start-2 row-span-2 row-start-1 md:col-start-3 md:row-span-1" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
    </>
  )
}
