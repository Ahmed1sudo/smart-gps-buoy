import { useState } from 'react'

/**
 * Shown when WebGL is unavailable or the 3D scene cannot start.
 * The images are renders of the same 3D model, stored in public/renders.
 */
const VIEWS = [
  { id: 'assembled', label: 'Assembled', src: '/renders/buoy-assembled.webp', alt: 'Smart GPS Buoy concept, assembled: clear dome over a blue solar panel and white GPS antenna, yellow upper housing with an LED band, black lower housing and a stainless attachment ring.' },
  { id: 'exploded', label: 'Exploded', src: '/renders/buoy-exploded.webp', alt: 'Exploded view: dome, bezel, solar panel, GPS antenna, LED diffuser, yellow housing, LED ring board, main board, power board, frame, seals, battery pack, black lower housing, bracket and ring separated vertically.' },
  { id: 'cutaway', label: 'Cutaway', src: '/renders/buoy-cutaway.webp', alt: 'Cutaway view: the housing is sectioned to show the electronics bay with two circuit boards and the battery pack in the lower housing.' },
  { id: 'wiring', label: 'Wiring', src: '/renders/buoy-wiring.webp', alt: 'Wiring view: see-through housing with colour-coded power, ground, data and antenna cables between the solar panel, boards, battery, antennas and LED ring.' },
] as const

export default function StudioFallback({ reason }: { reason: 'no-webgl' | 'failed' }) {
  const [view, setView] = useState<(typeof VIEWS)[number]['id']>('assembled')
  const current = VIEWS.find((v) => v.id === view)!
  return (
    <div className="absolute inset-0 flex flex-col bg-navy-950">
      <p role="status" className="t-small m-3 rounded-lg bg-white/5 p-3 text-mist sm:m-4">
        {reason === 'no-webgl'
          ? 'This browser or device does not support WebGL, so the interactive 3D studio is replaced by renders of the same model. The component inventory still works.'
          : 'The 3D studio could not start here, so renders of the model are shown instead. The rest of the site still works.'}
      </p>
      <div className="relative min-h-0 flex-1">
        <img src={current.src} alt={current.alt} className="absolute inset-0 h-full w-full object-contain p-2" />
      </div>
      <div className="seg mx-auto mb-3" role="group" aria-label="Rendered view">
        {VIEWS.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === view} onClick={() => setView(v.id)}>
            {v.label}
          </button>
        ))}
      </div>
    </div>
  )
}
