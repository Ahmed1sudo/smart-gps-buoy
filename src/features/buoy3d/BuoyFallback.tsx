import BuoyAtWaterline from '../../components/illustrations/BuoyAtWaterline'
import { BUOY_PARTS } from './buoyParts'

/**
 * Shown when WebGL is unavailable or the 3D scene fails to start.
 * Uses the concept drawing and lists every component's purpose.
 *
 * To use your own concept photo instead, place it at
 * `public/images/buoy-concept.jpg` and set USE_PHOTO to true.
 */
const USE_PHOTO = false
const PHOTO_SRC = '/images/buoy-concept.jpg'

export default function BuoyFallback({ reason }: { reason: string }) {
  return (
    <div className="grid h-full gap-8 overflow-auto bg-deep p-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:p-10">
      <div className="flex items-start justify-center">
        {USE_PHOTO ? (
          <img
            src={PHOTO_SRC}
            alt="Concept image of the Smart GPS Buoy: a yellow floating housing with a clear dome, dark solar panel, white GPS cap, LED ring and a metal attachment ring underneath."
            className="max-h-[70vh] w-auto rounded-lg object-contain"
          />
        ) : (
          <figure className="w-full max-w-sm">
            <div className="overflow-hidden rounded-lg bg-[linear-gradient(180deg,#cfe0df_0%,#cfe0df_31%,#0f5a6b_31%,#04202f_100%)]">
              <BuoyAtWaterline className="h-auto w-full" />
            </div>
            <figcaption className="mt-3 font-serif text-sm text-mist">
              Concept drawing of the Smart GPS Buoy floating at the waterline, tied to a net below.
            </figcaption>
          </figure>
        )}
      </div>
      <div>
        <p role="status" className="rounded-md bg-abyss/60 p-4 font-serif text-[1.02rem] leading-relaxed text-mist">
          {reason}
        </p>
        <h2 className="type-heading mt-8 text-2xl text-foam">Components</h2>
        <dl className="mt-4 divide-y divide-mist/15">
          {BUOY_PARTS.map((p) => (
            <div key={p.id} className="py-4">
              <dt className="type-label flex items-center gap-3 text-foam">
                <span
                  className="h-3.5 w-3.5 shrink-0 rounded-full ring-1 ring-mist/40"
                  style={{ background: p.swatch }}
                  aria-hidden="true"
                />
                {p.name}
              </dt>
              <dd className="mt-1.5 pl-[1.625rem] font-serif text-[1rem] leading-relaxed text-mist">
                {p.purpose}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
