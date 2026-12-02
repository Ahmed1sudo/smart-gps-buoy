/**
 * Three panels that line up into one sea panorama on wide screens.
 * Each panel is 500 × 400 with the waterline at y = 150.
 */

const W = 500
const H = 400
const WL = 150

function Backdrop({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b5d2d8" />
          <stop offset="1" stopColor="#e3ebe6" />
        </linearGradient>
        <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#11606f" />
          <stop offset="0.55" stopColor="#0a3d52" />
          <stop offset="1" stopColor="#05263a" />
        </linearGradient>
        <pattern id={`${id}-mesh`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0H18M0 0V18" stroke="#b9e3dd" strokeWidth="1.2" />
        </pattern>
      </defs>
      <rect width={W} height={WL} fill={`url(#${id}-sky)`} />
      <rect y={WL} width={W} height={H - WL} fill={`url(#${id}-sea)`} />
      <path
        d={`M0 ${WL} C42 ${WL - 7} 83 ${WL - 7} 125 ${WL} S208 ${WL + 7} 250 ${WL} S333 ${WL - 7} 375 ${WL} S458 ${WL + 7} 500 ${WL}`}
        fill="none"
        stroke="#e8f4f2"
        strokeWidth="2.5"
      />
    </>
  )
}

/** Simple outline of a small Omani fibreglass fishing boat. */
function Boat({ x, flip = false }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${WL - 30}) ${flip ? 'scale(-1 1)' : ''}`}>
      <path d="M0 18 H150 L132 40 H20 Z" fill="#f2f5f4" stroke="#0c1c26" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M8 28 H142" stroke="#0f7f7b" strokeWidth="4" />
      <rect x="96" y="-4" width="34" height="22" rx="3" fill="#cbb89a" stroke="#0c1c26" strokeWidth="2.5" />
      <path d="M28 18 V-18" stroke="#0c1c26" strokeWidth="3" />
    </g>
  )
}

function Buoy({ x, y = WL }: { x: number; y?: number }) {
  return (
    <g transform={`translate(${x - 26} ${y - 40})`}>
      <rect x="21" y="0" width="10" height="7" rx="3" fill="#f2f5f4" stroke="#0c1c26" strokeWidth="1.5" />
      <path d="M8 18 Q26 2 44 18 Z" fill="#a8dbe2" stroke="#0c1c26" strokeWidth="1.5" />
      <path d="M4 19 H48 Q52 32 44 43 Q36 51 26 51 Q16 51 8 43 Q0 32 4 19Z" fill="#f5c400" stroke="#0c1c26" strokeWidth="2" />
      <rect x="5" y="24" width="42" height="4" fill="#0f7f7b" />
      <circle cx="26" cy="58" r="5" fill="none" stroke="#dfe4e8" strokeWidth="2.5" />
    </g>
  )
}

function NetBelow({ id, x, y, w, h, opacity = 0.9 }: { id: string; x: number; y: number; w: number; h: number; opacity?: number }) {
  const path = `M${x} ${y} C${x + w * 0.3} ${y - 6} ${x + w * 0.7} ${y - 6} ${x + w} ${y} L${x + w - 18} ${y + h} C${x + w * 0.6} ${y + h + 12} ${x + w * 0.35} ${y + h + 12} ${x + 14} ${y + h} Z`
  return (
    <g opacity={opacity}>
      <clipPath id={`${id}-netclip`}>
        <path d={path} />
      </clipPath>
      <rect x={x} y={y - 10} width={w} height={h + 30} fill={`url(#${id}-mesh)`} clipPath={`url(#${id}-netclip)`} />
      <path d={`M${x} ${y} C${x + w * 0.3} ${y - 6} ${x + w * 0.7} ${y - 6} ${x + w} ${y}`} stroke="#d8cdb6" strokeWidth="3" fill="none" />
      {[0.15, 0.4, 0.65, 0.9].map((t) => (
        <ellipse key={t} cx={x + w * t} cy={y - 4} rx="7" ry="4" fill="#cbb89a" />
      ))}
    </g>
  )
}

function Fish({ x, y, s = 1, color = '#5f9ca7' }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0 C12 -10 32 -10 44 0 C32 10 12 10 0 0Z" fill={color} />
      <path d="M42 0 L56 -9 L53 0 L56 9Z" fill={color} />
    </g>
  )
}

export function StepAttach() {
  const id = 'step-attach'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>A fishing boat sets its net with the yellow buoy tied to the net’s line.</title>
      <Backdrop id={id} />
      <Boat x={40} />
      <path d="M186 140 C210 170 220 200 230 240" stroke="#d8cdb6" strokeWidth="2.5" fill="none" strokeDasharray="1 0" />
      <NetBelow id={id} x={150} y={244} w={260} h={120} />
      <Buoy x={360} />
      <path d="M360 168 C362 196 366 220 372 240" stroke="#d8cdb6" strokeWidth="2.5" fill="none" />
      {/* the attachment moment */}
      <circle cx="360" cy="168" r="17" fill="none" stroke="#f5c400" strokeWidth="2.5" strokeDasharray="5 4" />
      <g fontFamily="'Archivo Variable', sans-serif" fontSize="15" fontWeight="650">
        <path d="M372 182 L396 222 H486" stroke="#f2f5f4" strokeWidth="1.5" fill="none" />
        <text x="486" y="216" textAnchor="end" fill="#f2f5f4">Tied at the ring</text>
      </g>
      <Fish x={60} y={300} s={0.8} />
    </svg>
  )
}

export function StepLocate() {
  const id = 'step-locate'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>
        The buoy floats on its own above the net and works out its position from satellites. A
        communication link, still to be chosen, would pass the position on.
      </title>
      <Backdrop id={id} />
      {/* satellites */}
      {[
        [70, 34],
        [410, 26],
      ].map(([sx, sy]) => (
        <g key={sx} transform={`translate(${sx} ${sy})`}>
          <rect x="-6" y="-6" width="12" height="12" fill="#0c1c26" />
          <rect x="-26" y="-4" width="17" height="8" fill="#0f7f7b" />
          <rect x="9" y="-4" width="17" height="8" fill="#0f7f7b" />
        </g>
      ))}
      <path d="M78 44 L238 106" stroke="#0c1c26" strokeWidth="1.6" strokeDasharray="4 5" />
      <path d="M402 36 L262 106" stroke="#0c1c26" strokeWidth="1.6" strokeDasharray="4 5" />
      {/* position pulse */}
      <g transform={`translate(250 ${WL - 6})`}>
        <ellipse className="anim-ping" rx="40" ry="12" fill="none" stroke="#f5c400" strokeWidth="2.5" />
      </g>
      <Buoy x={250} />
      <path d="M250 168 C246 196 244 214 246 236" stroke="#d8cdb6" strokeWidth="2.5" fill="none" />
      <NetBelow id={id} x={120} y={240} w={260} h={124} />
      <Fish x={196} y={300} s={0.75} color="#6fa9b3" />
      {/* coordinate tag */}
      <g fontFamily="'Archivo Variable', sans-serif">
        <rect x="290" y="62" width="182" height="50" rx="8" fill="#04202f" />
        <text x="304" y="83" fill="#f2f5f4" fontSize="14" fontWeight="700" style={{ fontVariantNumeric: 'tabular-nums' }}>
          23.70000° N
        </text>
        <text x="304" y="102" fill="#f2f5f4" fontSize="14" fontWeight="700" style={{ fontVariantNumeric: 'tabular-nums' }}>
          58.56000° E
        </text>
        <text x="462" y="102" fill="#7fd1c7" fontSize="11" fontWeight="600" textAnchor="end">sample</text>
      </g>
    </svg>
  )
}

export function StepRecover() {
  const id = 'step-recover'
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-labelledby={`${id}-t`}>
      <title id={`${id}-t`}>A boat travels to the reported position, picks up the buoy and hauls the net out of the water.</title>
      <Backdrop id={id} />
      <Boat x={230} flip />
      <path d="M14 134 H70" stroke="#0c1c26" strokeWidth="1.6" strokeDasharray="3 6" />
      <path d="M30 124 H66" stroke="#0c1c26" strokeWidth="1.6" strokeDasharray="3 6" opacity=".5" />
      <Buoy x={258} y={WL - 2} />
      {/* net rising towards the boat */}
      <path d="M150 140 C160 180 190 205 220 214" stroke="#d8cdb6" strokeWidth="2.5" fill="none" />
      <g transform="rotate(-16 300 260)">
        <NetBelow id={id} x={200} y={214} w={210} h={92} opacity={0.85} />
      </g>
      <Fish x={330} y={340} s={0.8} color="#6fa9b3" />
      <Fish x={420} y={300} s={0.6} color="#4f8d98" />
      <g fontFamily="'Archivo Variable', sans-serif" fontSize="15" fontWeight="650">
        <path d="M300 190 L360 176 H470" stroke="#f2f5f4" strokeWidth="1.5" fill="none" />
        <text x="470" y="170" textAnchor="end" fill="#f2f5f4">Net hauled in</text>
      </g>
    </svg>
  )
}
