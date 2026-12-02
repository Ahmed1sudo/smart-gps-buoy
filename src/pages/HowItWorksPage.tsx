import { Link } from 'react-router'
import Icon from '../components/icons/Icon'
import SystemArchitecture from '../features/architecture/SystemArchitecture'
import { usePageMeta } from '../hooks/usePageMeta'

const STUDIO_BG = 'radial-gradient(120% 90% at 50% 38%, #f4f2ee 0%, #e3e2de 46%, #c9ccce 100%)'

/** Nautical-chart style graphic for the "locate" step. */
function ChartGraphic() {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" role="img" aria-label="A chart of the coast with a buoy position marked offshore and its coordinates.">
      <rect width="400" height="300" fill="#0b1b2d" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="300" stroke="#c2ccd5" strokeOpacity=".07" />
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 50} x2="400" y2={i * 50} stroke="#c2ccd5" strokeOpacity=".07" />
      ))}
      {/* depth contours */}
      <path d="M0 214 C70 204 120 222 190 210 S320 196 400 214" fill="none" stroke="#2f74ad" strokeOpacity=".35" />
      <path d="M0 180 C80 168 140 190 210 176 S330 160 400 176" fill="none" stroke="#2f74ad" strokeOpacity=".22" />
      {/* coastline */}
      <path d="M0 240 C40 232 70 246 110 236 C150 226 170 250 210 242 C250 234 290 254 330 246 C360 240 380 250 400 244 V300 H0Z" fill="#26323d" />
      <path d="M0 240 C40 232 70 246 110 236 C150 226 170 250 210 242 C250 234 290 254 330 246 C360 240 380 250 400 244" fill="none" stroke="#9aa6b1" strokeOpacity=".6" />
      {/* track of the reported position */}
      <g transform="translate(232 120)">
        <circle r="22" fill="none" stroke="#f2be22" strokeOpacity=".5" className="pulse-ring" />
        <circle r="9" fill="#f2be22" stroke="#071322" strokeWidth="3" />
        <circle r="3" fill="#071322" />
      </g>
      <g fontFamily="'Geist Mono Variable', monospace" fontSize="12" fill="#f3f1ec">
        <rect x="252" y="76" width="134" height="44" rx="6" fill="#071322" stroke="#c2ccd5" strokeOpacity=".2" />
        <text x="262" y="95">23.70000° N</text>
        <text x="262" y="112">58.56000° E</text>
      </g>
      <text x="14" y="26" fontFamily="'Instrument Sans Variable', sans-serif" fontSize="12" fill="#9aa6b1">Sample position, Muscat coast</text>
    </svg>
  )
}

const STEPS = [
  {
    n: '01',
    title: 'Attach the Buoy',
    body: 'Attach the floating GPS buoy to the fishing gear using its lower attachment point, so it stays on the surface above the net.',
    art: (
      <div className="relative h-full overflow-hidden" style={{ background: STUDIO_BG }}>
        <img
          src="/renders/buoy-assembled.webp"
          alt="Close view of the buoy’s black lower housing, stainless mounting bracket and attachment ring."
          className="absolute inset-0 h-full w-full origin-[50%_88%] scale-[2.4] object-cover"
          loading="lazy"
        />
      </div>
    ),
  },
  {
    n: '02',
    title: 'Locate the Gear',
    body: 'Use the buoy’s geographical coordinates to help identify where the fishing gear is, assuming an appropriate communication system provides the position.',
    art: <ChartGraphic />,
  },
  {
    n: '03',
    title: 'Recover the Net',
    body: 'Navigate towards the reported position and recover the fishing gear when sea and weather conditions allow.',
    art: (
      <img
        src="/hero/hero-wide.webp"
        alt="The yellow buoy at the waterline with its line running down to the net below."
        className="h-full w-full scale-[1.5] object-cover object-[78%_70%]"
        loading="lazy"
      />
    ),
  },
]

const QUESTIONS = [
  { title: 'Communication link', body: 'Mobile coverage at sea is limited. Whether 4G LTE is enough, or LoRa or satellite messaging is needed, has to be tested on the water.' },
  { title: 'Power budget', body: 'How much energy the modem and controller use, and how much the small solar panel can return, has not been measured.' },
  { title: 'Fit in 80 mm', body: 'The internal layout is a concept. Real boards, cells and connectors must be measured and test-fitted.' },
  { title: 'Buoyancy and stability', body: 'The buoy must float upright with the antenna clear of the water. Weight and volume have not been calculated.' },
  { title: 'Sealing', body: 'IP67 is a design target only. The seals, dome and cable grommet need real water-ingress testing.' },
  { title: 'Antennas near water', body: 'Both antennas sit close to the sea surface, which can weaken signals. Placement needs testing.' },
]

export default function HowItWorksPage() {
  usePageMeta(
    'How It Works — recovery steps and system architecture',
    'How the Smart GPS Buoy concept is meant to work: attach, locate and recover, and how a position could travel from GPS satellites through the buoy and a mobile network to a tracking website.',
  )

  return (
    <div className="flex-1">
      {/* ============================ Header ============================ */}
      <header className="bg-navy-950">
        <div className="shell pb-14 pt-[clamp(3.5rem,8vw,6.5rem)]">
          <p className="t-label text-fog">How It Works</p>
          <h1 className="t-display mt-3 max-w-[14ch] text-paper">From a lost net to a recovered one.</h1>
          <p className="t-lead mt-6 max-w-[52ch] text-mist">
            How we picture the buoy being used, and how its position could travel from the sea to a
            screen. This is a proposal: none of these steps has been tested at sea yet.
          </p>
        </div>
      </header>

      {/* ============================ Steps ============================ */}
      <section aria-labelledby="steps-title" className="on-paper bg-paper text-ink">
        <div className="shell py-[clamp(4rem,9vw,7rem)]">
          <h2 id="steps-title" className="t-h2 max-w-[20ch]">
            Recovery in three steps
          </h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6">
            {STEPS.map((s) => (
              <li key={s.n}>
                <div className="aspect-[4/3] overflow-hidden rounded-[22px]">{s.art}</div>
                <div className="mt-6 flex items-baseline gap-4">
                  <span className="t-mono text-[0.95rem] text-ocean" aria-hidden="true">
                    {s.n}
                  </span>
                  <div>
                    <h3 className="t-h3">
                      <span className="sr-only">Step {Number(s.n)}: </span>
                      {s.title}
                    </h3>
                    <p className="t-body mt-2 max-w-[42ch] text-ink/70">{s.body}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================ Architecture ============================ */}
      <section aria-labelledby="arch-title" className="bg-navy-950">
        <div className="shell py-[clamp(4rem,9vw,7rem)]">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="t-label text-fog">System architecture</p>
              <h2 id="arch-title" className="t-h1 mt-3 max-w-[18ch] text-paper">
                How a position would reach the map.
              </h2>
            </div>
            <p className="t-lead text-mist lg:col-span-5 lg:col-start-8 lg:self-end">
              A proposed path for a real deployment. The website and its demo map exist today; the
              communication link, server and database are future work.
            </p>
          </div>
          <div className="mt-10">
            <SystemArchitecture />
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            <div className="panel p-5">
              <Icon name="satellite" size={22} className="text-ocean-200" />
              <h3 className="t-h3 mt-4 text-paper">GPS only listens</h3>
              <p className="t-small mt-2 text-mist">
                A GPS receiver works out where it is from satellite signals, but it has no way to
                send that position anywhere. A separate communication link is always needed.
              </p>
            </div>
            <div className="panel p-5">
              <Icon name="signal" size={22} className="text-ocean-200" />
              <h3 className="t-h3 mt-4 text-paper">Coverage decides</h3>
              <p className="t-small mt-2 text-mist">
                4G LTE only works where the buoy can reach a mobile network. Near the coast that
                may be possible; further offshore it may not. This must be tested.
              </p>
            </div>
            <div className="panel p-5">
              <Icon name="antenna" size={22} className="text-ocean-200" />
              <h3 className="t-h3 mt-4 text-paper">Other options</h3>
              <p className="t-small mt-2 text-mist">
                LoRa radio with a receiver on the boat or shore, or satellite messaging, are
                possible alternatives. Each has its own range, power and cost trade-offs that we
                have not yet evaluated.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ============================ Open questions ============================ */}
      <section aria-labelledby="questions-title" className="on-paper bg-paper-2 text-ink">
        <div className="shell grid gap-10 py-[clamp(4rem,9vw,7rem)] lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="t-label text-slate">Engineering assumptions</p>
            <h2 id="questions-title" className="t-h1 mt-3 max-w-[14ch]">
              What we still have to prove.
            </h2>
            <p className="t-body mt-5 max-w-[40ch] text-ink/70">
              Being clear about the gaps is part of the project. These questions stand between the
              concept and a working device.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/explore" className="btn btn-dark">
                Explore the Buoy
              </Link>
              <Link to="/map" className="btn btn-outline-dark">
                Open GPS Map
              </Link>
            </div>
          </div>
          <dl className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:col-span-8">
            {QUESTIONS.map((q) => (
              <div key={q.title} className="border-t border-ink/15 pt-4">
                <dt className="t-h3">{q.title}</dt>
                <dd className="t-body mt-2 text-ink/70">{q.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  )
}
