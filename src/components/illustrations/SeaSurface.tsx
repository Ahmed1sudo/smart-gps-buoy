interface WaveStripProps {
  className?: string
  /** Colour of the water above the crest (the surface seen from above). */
  surface?: string
  /** Colour below the crest (the water column). */
  depth?: string
  animate?: boolean
}

/**
 * A repeating wave edge used to draw the waterline. It is twice the width of
 * its container so it can drift sideways seamlessly.
 */
export function WaveStrip({
  className = '',
  surface = '#2a7f8c',
  depth = '#0f5a6b',
  animate = true,
}: WaveStripProps) {
  // Ten identical wave periods across a 2400-unit strip. The strip is twice
  // the container width, so sliding it by half loops seamlessly.
  let crest = 'M0 14'
  for (let x = 0; x < 2400; x += 240) {
    crest += ` C${x + 40} 4 ${x + 80} 4 ${x + 120} 14 C${x + 160} 24 ${x + 200} 24 ${x + 240} 14`
  }
  return (
    <div className={`pointer-events-none overflow-hidden ${className}`} aria-hidden="true">
      <svg
        viewBox="0 0 2400 28"
        preserveAspectRatio="none"
        className={`block h-full w-[200%] ${animate ? 'anim-swell' : ''}`}
      >
        <rect width="2400" height="28" fill={surface} />
        <path d={`${crest} V28 H0Z`} fill={depth} />
        <path d={crest} fill="none" stroke="#e8f4f2" strokeWidth="2.2" opacity=".85" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

/** Layered silhouette of the Hajar mountains and the rocky Muscat coast. */
export function CoastRidge({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1600 220"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0 150 L70 118 L120 132 L190 86 L250 112 L320 64 L390 98 L450 80 L520 118 L600 92 L660 124 L760 104 L840 136 L960 120 L1060 146 L1180 128 L1300 150 L1420 138 L1600 156 V220 H0Z"
        fill="#9fb6b9"
        opacity=".55"
      />
      <path
        d="M0 176 L60 150 L110 162 L160 128 L220 150 L270 120 L340 156 L400 140 L470 168 L540 150 L600 176 L700 166 L800 184 L1600 190 V220 H0Z"
        fill="#7d8f8e"
        opacity=".75"
      />
      <path
        d="M0 200 L40 182 L90 190 L140 168 L190 186 L230 176 L280 196 L330 188 L380 204 L1600 208 V220 H0Z"
        fill="#5d5a50"
      />
    </svg>
  )
}
