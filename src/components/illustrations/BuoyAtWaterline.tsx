import { useId } from 'react'

interface BuoyAtWaterlineProps {
  className?: string
  /** Show the small field-guide annotations (desktop only). */
  annotations?: boolean
  /** Draw a trapped fish in the net. */
  showCatch?: boolean
}

/**
 * Side-view illustration of the Smart GPS Buoy floating at the waterline,
 * with its attachment ring, line and the fishing net below.
 *
 * viewBox is 600 × 1000. The waterline sits at y = 310 (31% from the top);
 * the hero uses that ratio to place the drawing on the page waterline.
 */
export const WATERLINE_RATIO = 0.31

export default function BuoyAtWaterline({
  className,
  annotations = false,
  showCatch = true,
}: BuoyAtWaterlineProps) {
  const uid = useId().replace(/:/g, '')
  const mesh = `mesh-${uid}`
  const body = `body-${uid}`
  const net = `net-${uid}`
  const shade = `shade-${uid}`
  const dome = `dome-${uid}`
  const netFade = `netfade-${uid}`

  return (
    <svg viewBox="0 0 600 1000" className={className} aria-hidden="true" focusable="false">
      <defs>
        <pattern
          id={mesh}
          width="30"
          height="30"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45) scale(1 0.82)"
        >
          <path d="M0 0 H30 M0 0 V30" stroke="#b9e3dd" strokeWidth="1.6" fill="none" />
        </pattern>
        <linearGradient id={netFade} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.15" />
        </linearGradient>
        <mask id={`${net}-mask`}>
          <rect x="0" y="560" width="600" height="440" fill={`url(#${netFade})`} />
        </mask>
        <clipPath id={net}>
          <path d="M28 640 C120 622 260 606 372 596 C384 700 404 820 432 968 C300 990 150 984 4 958 C16 850 22 740 28 640Z" />
        </clipPath>
        <clipPath id={body}>
          <path d="M322 214 H518 C530 286 514 346 486 384 C462 414 440 424 420 424 C400 424 378 414 354 384 C326 346 310 286 322 214Z" />
        </clipPath>
        <linearGradient id={shade} x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.75" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={dome} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f7fb" stopOpacity="0.85" />
          <stop offset="1" stopColor="#9fd3dd" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      {/* ---------- Below water: line and net ---------- */}
      <path
        d="M420 470 C414 520 392 560 372 598"
        stroke="#d8cdb6"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <g mask={`url(#${net}-mask)`}>
        <g clipPath={`url(#${net})`}>
          <rect x="0" y="560" width="600" height="440" fill={`url(#${mesh})`} />
        </g>
        {/* head rope with floats, foot rope */}
        <path
          d="M28 640 C120 622 260 606 372 596"
          stroke="#d8cdb6"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
        {[70, 150, 230, 310].map((x, i) => (
          <ellipse
            key={x}
            cx={x}
            cy={634 - i * 9.5}
            rx="13"
            ry="7"
            fill="#cbb89a"
            transform={`rotate(-5 ${x} ${634 - i * 9.5})`}
          />
        ))}
        <path
          d="M372 596 C384 700 404 820 432 968"
          stroke="#b9e3dd"
          strokeWidth="2"
          fill="none"
          opacity=".7"
        />
        <path d="M28 640 C22 740 16 850 4 958" stroke="#b9e3dd" strokeWidth="2" fill="none" opacity=".7" />
      </g>
      {showCatch && (
        <g opacity="0.92">
          {/* trapped fish inside the mesh */}
          <g transform="translate(186 760) rotate(-12)">
            <path d="M0 0 C18 -15 50 -15 66 0 C50 15 18 15 0 0Z" fill="#6fa9b3" />
            <path d="M64 0 L84 -13 L80 0 L84 13Z" fill="#6fa9b3" />
            <circle cx="14" cy="-2" r="2.6" fill="#04202f" />
          </g>
          {/* free fish passing by */}
          <g transform="translate(470 690) scale(0.7)" opacity=".75">
            <path d="M0 0 C18 -14 46 -14 62 0 C46 14 18 14 0 0Z" fill="#4f8d98" />
            <path d="M60 0 L78 -12 L74 0 L78 12Z" fill="#4f8d98" />
          </g>
        </g>
      )}

      {/* ---------- Attachment hardware ---------- */}
      <rect x="413" y="418" width="14" height="26" rx="3" fill="#c9ced3" />
      <rect x="406" y="414" width="28" height="9" rx="3" fill="#9ea6ad" />
      <circle cx="420" cy="458" r="16" fill="none" stroke="#dfe4e8" strokeWidth="7" />
      <circle cx="420" cy="458" r="16" fill="none" stroke="#8d969e" strokeWidth="2" strokeDasharray="4 30" />

      {/* ---------- Buoy body ---------- */}
      <path
        d="M322 214 H518 C530 286 514 346 486 384 C462 414 440 424 420 424 C400 424 378 414 354 384 C326 346 310 286 322 214Z"
        fill="#f5c400"
      />
      <g clipPath={`url(#${body})`}>
        <rect x="300" y="200" width="240" height="240" fill={`url(#${shade})`} />
        {/* moulded seam */}
        <path d="M300 288 H540" stroke="#c99f00" strokeWidth="3" />
        <path d="M300 291 H540" stroke="#ffe066" strokeWidth="1.5" opacity=".7" />
        {/* LED ring */}
        <rect x="300" y="232" width="240" height="16" fill="#1f3c47" />
        {[336, 358, 380, 402, 424, 446, 468, 490, 512].map((x) => (
          <circle key={x} cx={x} cy="240" r="3.3" fill="#bff3ff" />
        ))}
        {/* submerged part, tinted by the water */}
        <rect x="300" y="310" width="240" height="140" fill="#0b4a63" opacity=".5" />
      </g>
      {/* top rim */}
      <rect x="318" y="204" width="204" height="14" rx="5" fill="#e3b400" />
      {/* bolts */}
      {[334, 372, 468, 506].map((x) => (
        <circle key={x} cx={x} cy="211" r="2.6" fill="#9a7c00" />
      ))}

      {/* ---------- Solar panel, dome, antenna ---------- */}
      <rect x="344" y="194" width="152" height="11" rx="2" fill="#15222c" />
      <path d="M352 199.5 H488" stroke="#3a5566" strokeWidth="1" />
      <path
        d="M344 196 C344 152 376 128 420 128 C464 128 496 152 496 196 Z"
        fill={`url(#${dome})`}
        stroke="#e9f7fb"
        strokeOpacity=".9"
        strokeWidth="2"
      />
      <path d="M364 178 C368 158 384 144 404 139" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity=".75" />
      <rect x="401" y="108" width="38" height="24" rx="11" fill="#f2f5f4" />
      <rect x="410" y="130" width="20" height="8" fill="#d9dee2" />
      <rect x="401" y="122" width="38" height="4" fill="#d9dee2" />

      {/* foam where the hull meets the surface */}
      <path d="M296 310 C320 302 340 316 362 309 C384 302 400 316 420 310 C444 302 460 316 482 309 C500 304 522 314 544 308" stroke="#f2f5f4" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".9" />

      {annotations && (
        <g
          fontFamily="'Archivo Variable', sans-serif"
          fontSize="15"
          fontWeight="650"
          style={{ fontVariationSettings: "'wdth' 105" }}
        >
          <path d="M440 118 H520 L540 98 H590" stroke="#0c1c26" strokeWidth="1.5" fill="none" />
          <circle cx="440" cy="118" r="3.5" fill="#0c1c26" />
          <text x="590" y="88" textAnchor="end" fill="#0c1c26">GPS cap faces the sky</text>
          <path d="M437 462 H520 L540 482 H590" stroke="#f2f5f4" strokeWidth="1.5" fill="none" />
          <circle cx="437" cy="462" r="3.5" fill="#f2f5f4" />
          <text x="590" y="504" textAnchor="end" fill="#f2f5f4">Metal ring holds</text>
          <text x="590" y="522" textAnchor="end" fill="#f2f5f4">the net line</text>
        </g>
      )}
    </svg>
  )
}
