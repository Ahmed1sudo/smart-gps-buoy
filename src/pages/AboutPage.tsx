import { Link } from 'react-router'
import { WaveStrip } from '../components/illustrations/SeaSurface'
import { usePageMeta } from '../hooks/usePageMeta'

const IS = [
  'A student innovation concept',
  'An interactive 3D model and a demonstration map',
  'A starting point for design, prototyping and testing',
]
const IS_NOT = [
  'A finished or commercial product',
  'Tested at sea or proven to recover nets',
  'Connected to any real device or live data',
]

export default function AboutPage() {
  usePageMeta(
    'About Us — student innovators at UTAS Muscat',
    'We are students at the University of Technology and Applied Sciences in Muscat, Oman, exploring how a floating GPS buoy could help fishermen recover lost fishing gear.',
  )

  return (
    <div className="flex-1">
      <section aria-labelledby="about-title" className="relative overflow-hidden bg-deep">
        <div className="mx-auto max-w-[110rem] px-5 pb-[clamp(3.5rem,8vw,6.5rem)] pt-[clamp(3rem,8vw,6rem)] md:px-8">
          <h1 id="about-title" className="type-display max-w-[15ch] text-[clamp(2.4rem,7vw,5.5rem)] text-foam">
            Student innovators in Muscat, looking at the sea on our doorstep.
          </h1>
          <p className="prose-field mt-7 text-mist">
            We are a team of students at the University of Technology and Applied Sciences – Muscat,
            Oman. Smart GPS Buoy is our innovation project: an idea for helping fishermen find and
            recover fishing gear that has been lost at sea.
          </p>
        </div>
        <WaveStrip className="h-6" surface="#0a3a52" depth="#f2f5f4" />
      </section>

      <section className="on-light bg-foam text-ink">
        <div className="mx-auto grid max-w-[110rem] gap-x-16 gap-y-12 px-5 py-[clamp(4rem,9vw,7rem)] md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          <p className="type-heading max-w-[20ch] self-start text-[clamp(1.7rem,3.6vw,2.8rem)] text-deep lg:sticky lg:top-28">
            A lost net is lost twice: once for the fisherman, and again for every animal it catches
            afterwards.
          </p>

          <div className="prose-field space-y-10 text-ink/85">
            <div>
              <h2 className="type-heading text-[1.6rem] text-ink">Why lost fishing gear</h2>
              <p className="mt-3">
                Fishing is part of daily life along Oman’s coast. When we started reading about ghost
                fishing, we were struck by how simple the core problem is. Nets get lost to storms,
                currents and rocks, and once they are out of sight there is often no way to know where
                they went. They keep catching marine life, and the fisherman loses equipment they paid
                for.
              </p>
            </div>
            <div>
              <h2 className="type-heading text-[1.6rem] text-ink">Engineering for the sea</h2>
              <p className="mt-3">
                We are interested in where engineering, technology and marine sustainability meet.
                A GPS receiver, a small solar panel and a bright floating housing are all familiar
                parts. Our question is whether they can be combined into something simple and
                affordable enough to tie to an ordinary net.
              </p>
            </div>
            <div>
              <h2 className="type-heading text-[1.6rem] text-ink">What the buoy is for</h2>
              <p className="mt-3">
                The Smart GPS Buoy is meant to float above the net it is attached to and know its own
                position. If the net is lost, that position could guide the fisherman back to it.
                The LED ring and yellow housing are there so the buoy can be seen once the boat is close.
              </p>
            </div>
            <div>
              <h2 className="type-heading text-[1.6rem] text-ink">Where we want to take it</h2>
              <p className="mt-3">
                Our vision is that recovering a lost net should be a normal part of fishing, not a
                matter of luck. The next steps are choosing a communication method, building a
                prototype and testing it with people who fish for a living. This website is how we
                are sharing the idea along the way.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="honest-title" className="bg-abyss">
        <div className="mx-auto max-w-[110rem] px-5 py-[clamp(4rem,8vw,6rem)] md:px-8">
          <h2 id="honest-title" className="type-heading text-[clamp(1.8rem,3.6vw,2.6rem)] text-foam">
            What this project is, and what it isn’t
          </h2>
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div className="rounded-2xl bg-deep p-6 md:p-8">
              <h3 className="type-label text-lg text-seafoam">It is</h3>
              <ul className="mt-4 space-y-3 font-serif text-[1.06rem] text-foam">
                {IS.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-seafoam" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl p-6 shadow-[inset_0_0_0_1.5px_rgb(169_195_204/0.3)] md:p-8">
              <h3 className="type-label text-lg text-buoy">It is not (yet)</h3>
              <ul className="mt-4 space-y-3 font-serif text-[1.06rem] text-foam">
                {IS_NOT.map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full border-2 border-buoy" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/explore" className="btn btn-buoy">
              Explore the Buoy
            </Link>
            <Link to="/how-it-works" className="btn btn-line">
              See how it works
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
