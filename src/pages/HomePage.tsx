import { Link } from 'react-router'
import Icon, { type IconName } from '../components/icons/Icon'
import Hero from '../features/hero/Hero'
import callouts from '../features/home/productCallouts.json'
import { usePageMeta } from '../hooks/usePageMeta'

const PROBLEM: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'warning',
    title: 'Nets go missing',
    body: 'Storms, strong currents, rocky seabeds and passing vessels can separate a net from the boat that set it.',
  },
  {
    icon: 'refresh',
    title: 'They keep fishing',
    body: 'An abandoned net goes on trapping fish, crabs, turtles and seabirds, and can drag across reefs as it drifts.',
  },
  {
    icon: 'crosshair',
    title: 'Nobody knows where',
    body: 'Once a net sinks or drifts out of sight there is usually no reliable way to find it again.',
  },
]

type CalloutKey = keyof typeof callouts
const CALLOUTS: { key: CalloutKey; label: string; side: 'left' | 'right' }[] = [
  { key: 'gnss', label: 'GPS antenna on its mount', side: 'right' },
  { key: 'dome', label: 'Clear protective dome', side: 'left' },
  { key: 'solar', label: 'Photovoltaic cells', side: 'right' },
  { key: 'led', label: 'LED visibility ring', side: 'right' },
  { key: 'upper', label: 'Electronics bay', side: 'left' },
  { key: 'lower', label: 'Battery and ballast', side: 'right' },
  { key: 'ring', label: 'Stainless attachment ring', side: 'left' },
]

const SPECS: { label: string; value: string; status: string }[] = [
  { label: 'Size', value: 'Ø 80 mm × 180 mm', status: 'Preliminary' },
  { label: 'Positioning', value: 'GNSS receiver and antenna', status: 'Proposed' },
  { label: 'Reporting', value: '4G LTE modem and SIM', status: 'Proposed' },
  { label: 'Power', value: 'Solar panel and Li-ion cells', status: 'Proposed' },
  { label: 'Visibility', value: 'Yellow housing, LED ring', status: 'Proposed' },
  { label: 'Sealing', value: 'O-ring joints, IP67 as a target', status: 'Not tested' },
]

const FLOW: { icon: IconName; title: string; body: string }[] = [
  { icon: 'satellite', title: 'Satellites', body: 'Broadcast timing signals' },
  { icon: 'antenna', title: 'Buoy', body: 'Works out its position' },
  { icon: 'signal', title: '4G LTE', body: 'Sends it when in coverage' },
  { icon: 'server', title: 'Server', body: 'Stores each report' },
  { icon: 'pin', title: 'Map', body: 'Shows where the net is' },
]

const STUDIO_BG = 'radial-gradient(120% 90% at 50% 38%, #f4f2ee 0%, #e3e2de 46%, #c9ccce 100%)'

function ProductShot() {
  return (
    <figure className="relative">
      <div className="relative aspect-[1068/1035] overflow-hidden rounded-[28px]" style={{ background: STUDIO_BG }}>
        <img
          src="/renders/buoy-assembled.webp"
          alt="The Smart GPS Buoy concept: a clear dome over a blue solar panel and white GPS antenna, a yellow upper housing with a frosted LED band, a black lower housing and a stainless attachment ring."
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          width={1068}
          height={1035}
        />
        <div aria-hidden="true" className="absolute inset-0 hidden md:block">
          {CALLOUTS.map((c) => {
            const [x, y] = callouts[c.key]
            const toLeft = c.side === 'left'
            return (
              <div key={c.key} className="absolute" style={{ left: `${x * 100}%`, top: `${y * 100}%` }}>
                <span className="absolute -left-[4px] -top-[4px] h-2 w-2 rounded-full bg-ink ring-[3px] ring-white/85" />
                <span className={`absolute top-0 flex -translate-y-1/2 items-center gap-0 whitespace-nowrap ${toLeft ? 'right-1 flex-row-reverse' : 'left-1'}`}>
                  <span className="h-px w-10 bg-ink/45 lg:w-14 xl:w-20" />
                  <span className="rounded-md bg-white/85 px-2 py-1 text-[0.78rem] font-medium text-ink backdrop-blur">{c.label}</span>
                </span>
              </div>
            )
          })}
        </div>
      </div>
      <figcaption className="t-small mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-mist md:hidden">
        {CALLOUTS.map((c) => (
          <span key={c.key} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-buoy" aria-hidden="true" />
            {c.label}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}

export default function HomePage() {
  usePageMeta(
    'Smart GPS Buoy — Helping recover lost fishing nets',
    'A student innovation concept from UTAS Muscat: a floating GPS buoy that marks fishing nets so lost gear can be found and recovered, reducing ghost fishing.',
  )

  return (
    <>
      <Hero />

      {/* ============================ Problem ============================ */}
      <section aria-labelledby="problem-title" className="on-paper bg-paper text-ink">
        <div className="shell grid gap-x-16 gap-y-12 py-[clamp(4.5rem,10vw,8.5rem)] lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="t-label text-slate">The problem</p>
            <h2 id="problem-title" className="t-h1 mt-3 max-w-[13ch]">
              A lost net keeps fishing.
            </h2>
            <p className="t-lead mt-6 max-w-[42ch] text-ink/75">
              This is ghost fishing. It happens out of sight, long after anyone remembers the net.
              Finding the net is the first step to stopping it.
            </p>
          </div>
          <ul className="grid gap-8 sm:grid-cols-3 lg:col-span-7 lg:gap-6">
            {PROBLEM.map((p) => (
              <li key={p.title} className="border-t border-ink/15 pt-5">
                <Icon name={p.icon} size={22} className="text-ocean" />
                <h3 className="t-h3 mt-4">{p.title}</h3>
                <p className="t-body mt-2 text-ink/70">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============================ Product ============================ */}
      <section aria-labelledby="product-title" className="bg-navy-950">
        <div className="shell grid items-center gap-x-16 gap-y-12 py-[clamp(4.5rem,10vw,8rem)] lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="t-label text-fog">The concept</p>
            <h2 id="product-title" className="t-h1 mt-3 max-w-[16ch] text-paper">
              A floating marker that knows where the net is.
            </h2>
            <p className="t-lead mt-6 max-w-[44ch] text-mist">
              Tied to the net’s line, the buoy floats above it. A GPS receiver works out its
              position, and a mobile modem is proposed to report that position so the net can be
              found again.
            </p>
            <dl className="mt-9 divide-y divide-white/8 border-y border-white/8">
              {SPECS.map((s) => (
                <div key={s.label} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-x-4 gap-y-0.5 py-3.5 sm:grid-cols-[7.5rem_1fr_auto]">
                  <dt className="t-label text-fog">{s.label}</dt>
                  <dd className="text-[0.95rem] text-paper">{s.value}</dd>
                  <dd className="t-small col-start-2 text-fog sm:col-start-3">{s.status}</dd>
                </div>
              ))}
            </dl>
            <Link to="/explore" className="btn btn-primary mt-8">
              Explore the Buoy
            </Link>
          </div>
          <div className="lg:col-span-7">
            <ProductShot />
          </div>
        </div>
      </section>

      {/* ============================ Inside ============================ */}
      <section aria-labelledby="inside-title" className="bg-abyss">
        <div className="shell py-[clamp(4.5rem,10vw,8rem)]">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-6">
              <p className="t-label text-fog">Inside the buoy</p>
              <h2 id="inside-title" className="t-h1 mt-3 max-w-[18ch] text-paper">
                Every part you can open, separate and trace.
              </h2>
            </div>
            <p className="t-lead text-mist lg:col-span-5 lg:col-start-8">
              The engineering studio shows the proposed electronics, battery and wiring in 3D. Open
              the housing, slice through it, or follow power and data from the solar panel to the
              antennas.
            </p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {[
              {
                src: '/renders/buoy-cutaway.webp',
                title: 'Cutaway',
                body: 'Two stacked boards in the electronics bay, battery low in the black housing.',
                alt: 'Cutaway render of the buoy showing two circuit boards above a two-cell battery pack.',
              },
              {
                src: '/renders/buoy-wiring.webp',
                title: 'Wiring',
                body: 'Colour-coded power, ground, data and antenna paths through a see-through shell.',
                alt: 'Wiring render of the buoy with a see-through housing and colour-coded cables.',
              },
            ].map((c) => (
              <figure key={c.title} className="overflow-hidden rounded-[24px] bg-navy-900">
                <div className="relative aspect-[4/3] overflow-hidden" style={{ background: STUDIO_BG }}>
                  <img src={c.src} alt={c.alt} loading="lazy" className="absolute inset-0 h-full w-full scale-[1.18] object-cover object-[50%_42%]" />
                </div>
                <figcaption className="flex flex-col gap-1 p-5 sm:flex-row sm:items-baseline sm:gap-4">
                  <span className="t-h3 text-paper">{c.title}</span>
                  <span className="t-small text-mist">{c.body}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <Link to="/explore" className="btn btn-secondary mt-8">
            Open the engineering studio
            <Icon name="arrow-right" size={18} />
          </Link>
        </div>
      </section>

      {/* ============================ System ============================ */}
      <section aria-labelledby="system-title" className="on-paper bg-paper text-ink">
        <div className="shell py-[clamp(4.5rem,10vw,8rem)]">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="t-label text-slate">From sea to screen</p>
              <h2 id="system-title" className="t-h1 mt-3 max-w-[16ch]">
                How a position could reach the fisherman.
              </h2>
            </div>
            <p className="t-lead text-ink/70 lg:col-span-5 lg:col-start-8 lg:self-end">
              GPS tells the buoy where it is, but GPS cannot send that position anywhere. A
              separate link, proposed to be 4G LTE, would carry it to a server and on to a map.
            </p>
          </div>
          <ol className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-ink/10 sm:grid-cols-3 lg:grid-cols-5">
            {FLOW.map((f, i) => (
              <li key={f.title} className="bg-paper p-5 lg:p-6">
                <div className="flex items-center justify-between text-ocean">
                  <Icon name={f.icon} size={24} />
                  <span className="t-mono t-small text-slate" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="t-h3 mt-6">{f.title}</h3>
                <p className="t-small mt-1 text-ink/65">{f.body}</p>
              </li>
            ))}
            <li className="bg-paper p-5 sm:hidden" aria-hidden="true" />
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link to="/how-it-works" className="btn btn-dark">
              See how it works
            </Link>
            <p className="t-small text-slate">The communication link and server are future work, not yet built.</p>
          </div>
        </div>
      </section>

      {/* ============================ Map ============================ */}
      <section aria-labelledby="map-teaser-title" className="bg-navy-900">
        <div className="shell grid gap-10 py-[clamp(4rem,8vw,6.5rem)] md:grid-cols-12 md:items-center">
          <div className="md:col-span-7">
            <p className="t-label text-fog">Tracking dashboard</p>
            <h2 id="map-teaser-title" className="t-h1 mt-3 max-w-[18ch] text-paper">
              See where a reported buoy would appear.
            </h2>
            <p className="t-lead mt-5 max-w-[46ch] text-mist">
              Three sample buoys off the Muscat coast, manual coordinates and the telemetry fields a
              real device would report. Demonstration data only.
            </p>
            <Link to="/map" className="btn btn-primary mt-8">
              Open GPS Map
            </Link>
          </div>
          <div className="md:col-span-5" aria-hidden="true">
            <div className="panel t-mono grid gap-3 p-5 text-[0.9rem]">
              <div className="flex items-center justify-between">
                <span className="text-paper">SGB-DEMO-01</span>
                <span className="badge badge-demo">Demo data</span>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-white/8 pt-3 text-mist">
                <span>Latitude</span>
                <span className="text-right text-paper">23.70000° N</span>
                <span>Longitude</span>
                <span className="text-right text-paper">58.56000° E</span>
                <span>Link</span>
                <span className="text-right text-fog">No live device</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
