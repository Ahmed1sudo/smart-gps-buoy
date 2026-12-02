import { Link } from 'react-router'
import { StepAttach, StepLocate, StepRecover } from '../components/illustrations/RecoverySteps'
import { usePageMeta } from '../hooks/usePageMeta'

const STEPS = [
  {
    n: '01',
    title: 'Attach the Buoy',
    body: 'Attach the floating GPS buoy to the fishing gear using its lower attachment point, so the buoy stays on the surface above the net.',
    Art: StepAttach,
  },
  {
    n: '02',
    title: 'Locate the Gear',
    body: 'Use the buoy’s geographical coordinates to help identify where the fishing gear is, assuming a suitable communication system passes the position on.',
    Art: StepLocate,
  },
  {
    n: '03',
    title: 'Recover the Net',
    body: 'Navigate towards the reported position and recover the fishing gear when sea and weather conditions allow.',
    Art: StepRecover,
  },
]

const OPEN_QUESTIONS = [
  {
    title: 'The communication link',
    body: 'A GPS receiver knows where it is, but the position still has to reach the fisherman. We have not yet chosen how, for example by mobile network, radio or satellite.',
  },
  {
    title: 'Power',
    body: 'How much energy the electronics need and how much the solar panel could supply have not been measured.',
  },
  {
    title: 'Life at sea',
    body: 'Waterproofing, salt, sun and impact resistance all need real materials and testing.',
  },
  {
    title: 'Attachment strength',
    body: 'The ring and line must hold the buoy to a net in rough water without tearing free.',
  },
]

export default function HowItWorksPage() {
  usePageMeta(
    'How It Works — the proposed recovery process',
    'How the Smart GPS Buoy concept is meant to work in three steps: attach the buoy to the fishing gear, locate the gear from its coordinates, and recover the net.',
  )

  return (
    <div className="on-light flex-1 bg-foam text-ink">
      <header className="mx-auto max-w-[110rem] px-5 pb-10 pt-[clamp(3rem,8vw,6rem)] md:px-8">
        <h1 className="type-display max-w-[14ch] text-[clamp(2.4rem,7vw,5.5rem)]">How recovery could work</h1>
        <p className="prose-field mt-6 text-ink/80">
          This is how we picture the buoy being used, from the moment a net is set to the moment it
          comes back on board. It is a proposal: none of these steps has been tested at sea yet.
        </p>
      </header>

      <section aria-label="Three steps" className="mx-auto max-w-[110rem] px-0 md:px-8">
        <ol className="grid gap-12 md:grid-cols-3 md:gap-0">
          {STEPS.map(({ n, title, body, Art }, i) => (
            <li key={n} className="flex flex-col">
              <div
                className={`overflow-hidden ${i === 0 ? 'md:rounded-l-2xl' : ''} ${i === 2 ? 'md:rounded-r-2xl' : ''}`}
              >
                <Art />
              </div>
              <div className="px-5 pt-6 md:px-0 md:pr-8 md:pt-8">
                <p className="type-display text-[clamp(2.4rem,4.5vw,3.6rem)] leading-none text-teal" aria-hidden="true">
                  {n}
                </p>
                <h2 className="type-heading mt-3 text-[clamp(1.45rem,2.4vw,1.9rem)]">
                  <span className="sr-only">Step {Number(n)}: </span>
                  {title}
                </h2>
                <p className="mt-3 max-w-[44ch] font-serif text-[1.08rem] leading-relaxed text-ink/80">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="questions-title"
        className="mx-auto mt-[clamp(4rem,9vw,7rem)] max-w-[110rem] px-5 pb-[clamp(4rem,9vw,7rem)] md:px-8"
      >
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <h2 id="questions-title" className="type-heading max-w-[15ch] text-[clamp(1.9rem,4vw,3rem)]">
              What we still have to work out
            </h2>
            <p className="prose-field mt-5 text-ink/80">
              Being clear about the gaps is part of the project. These are the questions between our
              concept and a working device.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/explore" className="btn btn-ink">
                Explore the Buoy
              </Link>
              <Link to="/map" className="btn border-2 border-ink text-ink hover:bg-ink hover:text-foam">
                Open GPS Map
              </Link>
            </div>
          </div>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {OPEN_QUESTIONS.map((q) => (
              <div key={q.title} className="border-t-[3px] border-buoy pt-4">
                <dt className="type-heading text-xl">{q.title}</dt>
                <dd className="mt-2 font-serif text-[1.04rem] leading-relaxed text-ink/80">{q.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  )
}
