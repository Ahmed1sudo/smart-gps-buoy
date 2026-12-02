interface BuoyGlyphProps {
  className?: string
  title?: string
}

/** Small buoy mark used in the logo, map markers and list bullets. */
export default function BuoyGlyph({ className, title }: BuoyGlyphProps) {
  return (
    <svg
      viewBox="0 0 34 46"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect x="14.5" y="1" width="5" height="5" rx="1.8" fill="#f2f5f4" />
      <path d="M5.5 14 Q17 3 28.5 14Z" fill="#a8dbe2" fillOpacity=".75" />
      <rect x="6" y="13" width="22" height="2.4" rx="1" fill="#1a2a36" />
      <path
        d="M3.5 15.4 H30.5 Q33 24 28 31 Q23 36.5 17 36.5 Q11 36.5 6 31 Q1 24 3.5 15.4Z"
        fill="#f5c400"
        stroke="#04202f"
        strokeWidth="1.2"
      />
      <rect x="4" y="19.4" width="26" height="2.6" fill="#0f7f7b" />
      <rect x="16" y="36" width="2" height="4" fill="#c9ced3" />
      <circle cx="17" cy="42" r="2.8" fill="none" stroke="#c9ced3" strokeWidth="1.8" />
    </svg>
  )
}
