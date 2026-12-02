import { Link } from 'react-router'
import { usePageMeta } from '../hooks/usePageMeta'

const STORY = [
  {
    title: 'Why lost fishing gear',
    body: 'Fishing is part of daily life along Oman’s coast. When we started reading about ghost fishing, we were struck by how simple the core problem is. Nets get lost to storms, currents and rocks, and once they are out of sight there is often no way to know where they went. They keep catching marine life, and the fisherman loses equipment they paid for.',
  },
  {
    title: 'Engineering for the sea',
    body: 'We are interested in where engineering, technology and marine sustainability meet. A GPS receiver, a small solar panel, a mobile modem and a bright floating housing are all familiar parts. Our question is whether they can be combined into something simple and affordable enough to tie to an ordinary net.',
  },
  {
    title: 'What the buoy is for',
    body: 'The Smart GPS Buoy is meant to float above the net it is attached to and know its own position. If the net is lost, that position could guide the fisherman back to it. The LED ring and yellow housing are there so the buoy can be seen once the boat is close.',
  },
  {
    title: 'Where we want to take it',
    body: 'Our vision is that recovering a lost net should be a normal part of fishing, not a matter of luck. The next steps are choosing a communication method, building a prototype and testing it with people who fish for a living. This website is how we are sharing the idea along the way.',
  },
]

const FACTS = [
  { label: 'Institution', value: 'University of Technology and Applied Sciences – Muscat' },
  { label: 'Project type', value: 'Student innovation project' },
  { label: 'Stage', value: 'Concept design and visualisation' },
  { label: 'Next step', value: 'Physical prototype and testing' },
]

const IS = ['A student innovation concept', 'A proposed hardware architecture', 'An interactive 3D model and a demonstration map']
const IS_NOT = ['A finished or commercial product', 'Tested at sea or proven to recover nets', 'Certified, including for water resistance', 'Connected to any real device or live data']

export default function AboutPage() {
  usePageMeta(
    'About Us — student innovators at UTAS Muscat',
    'We are students at the University of Technology and Applied Sciences in Muscat, Oman, exploring how a floating GPS buoy could help fishermen recover lost fishing gear.',
  )

  return (
    <div className="flex-1">
      <header className="relative overflow-hidden bg-navy-950">
        <img src="/hero/hero-wide.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[70%_40%] opacity-35" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/30" />
        <div className="shell relative pb-16 pt-[clamp(3.5rem,9vw,7rem)]">
          <p className="t-label text-fog">About Us</p>
          <h1 className="t-display mt-3 max-w-[15ch] text-paper">Student innovators in Muscat.</h1>
          <p className="t-lead mt-6 max-w-[52ch] text-mist">
            We are a team of students at the University of Technology and Applied Sciences – Muscat,
            Oman. Smart GPS Buoy is our innovation project: an idea for helping fishermen find and
            recover fishing gear that has been lost at sea.
          </p>
          <dl className="mt-10 grid max-w-4xl gap-px overflow-hidden rounded-2xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map((f) => (
              <div key={f.label} className="bg-navy-950/80 p-4">
                <dt className="t-label text-fog">{f.label}</dt>
                <dd className="mt-1 text-[0.95rem] text-paper">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <section className="on-paper bg-paper text-ink">
        <div className="shell grid gap-x-16 gap-y-12 py-[clamp(4rem,9vw,7rem)] lg:grid-cols-12">
          <p className="t-h1 self-start text-navy-700 lg:sticky lg:top-28 lg:col-span-5">
            A lost net is lost twice: once for the fisherman, and again for every animal it catches
            afterwards.
          </p>
          <div className="grid gap-10 lg:col-span-6 lg:col-start-7">
            {STORY.map((s) => (
              <div key={s.title}>
                <h2 className="t-h3">{s.title}</h2>
                <p className="t-lead mt-3 text-ink/75">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="honest-title" className="bg-abyss">
        <div className="shell py-[clamp(4rem,8vw,6rem)]">
          <h2 id="honest-title" className="t-h2 text-paper">
            What this project is, and what it isn’t yet
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="panel p-6 md:p-8">
              <h3 className="t-label text-ok">It is</h3>
              <ul className="mt-4 grid gap-3">
                {IS.map((t) => (
                  <li key={t} className="flex gap-3 text-paper">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-ok" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl p-6 shadow-[inset_0_0_0_1px_rgb(194_204_213/0.16)] md:p-8">
              <h3 className="t-label text-buoy">It is not yet</h3>
              <ul className="mt-4 grid gap-3">
                {IS_NOT.map((t) => (
                  <li key={t} className="flex gap-3 text-paper">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full border border-buoy" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/explore" className="btn btn-primary">
              Explore the Buoy
            </Link>
            <Link to="/how-it-works" className="btn btn-secondary">
              See how it works
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
