import type { SVGProps } from 'react'

/**
 * One consistent icon set: 24px grid, 1.6px stroke, round joins.
 * Icons are decorative (aria-hidden) unless a title is passed.
 */
export type IconName =
  | 'assembled'
  | 'exploded'
  | 'cutaway'
  | 'wiring'
  | 'sun'
  | 'moon'
  | 'open'
  | 'close'
  | 'plus'
  | 'minus'
  | 'reset'
  | 'chevron-right'
  | 'chevron-down'
  | 'arrow-right'
  | 'info'
  | 'copy'
  | 'check'
  | 'external'
  | 'satellite'
  | 'signal'
  | 'battery'
  | 'pin'
  | 'crosshair'
  | 'x'
  | 'menu'
  | 'play'
  | 'pause'
  | 'layers'
  | 'cloud'
  | 'database'
  | 'server'
  | 'globe'
  | 'cpu'
  | 'antenna'
  | 'warning'
  | 'wifi-off'
  | 'refresh'
  | 'clock'
  | 'gps-fix'

const PATHS: Record<IconName, string> = {
  assembled: 'M12 3l7.5 4.2v9.6L12 21l-7.5-4.2V7.2L12 3zM4.5 7.2L12 11.4l7.5-4.2M12 11.4V21',
  exploded: 'M12 2.5l6 3.2-6 3.2-6-3.2 6-3.2zM6 11l6 3.2 6-3.2M6 16.3l6 3.2 6-3.2',
  cutaway: 'M12 3a9 9 0 1 0 0 18V3zM12 3a9 9 0 0 1 9 9h-9',
  wiring: 'M3 7h5a3 3 0 0 1 3 3v4a3 3 0 0 0 3 3h7M3 17h3M18 7h3M14 7h1.5',
  sun: 'M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6',
  moon: 'M20 14.6A8.5 8.5 0 0 1 9.4 4a8.5 8.5 0 1 0 10.6 10.6z',
  open: 'M5 12h14v8H5zM6 9.5l11.5-4.2M9.5 8.2 9 6.8M14.5 6.4 14 5',
  close: 'M5 11h14v9H5zM5 8h14',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  reset: 'M4 12a8 8 0 1 0 2.3-5.6M4 4v4.5h4.5',
  'chevron-right': 'M9.5 6l6 6-6 6',
  'chevron-down': 'M6 9.5l6 6 6-6',
  'arrow-right': 'M5 12h14M13 6l6 6-6 6',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.6v.4',
  copy: 'M9 9h10v11H9zM15 9V5H5v11h4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  external: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  satellite: 'M5.5 9.5l4-4 3 3-4 4zM12.5 16.5l4-4 3 3-4 4zM9 13l2 2M12 10l2 2M15 7l1.5-1.5M4 20a6 6 0 0 1 6-6',
  signal: 'M4 20v-3M9 20v-6M14 20V9M19 20V4',
  battery: 'M3.5 8h15v8h-15zM20.5 11v2M6 10.5h5v3H6z',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  crosshair: 'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 2v5M12 17v5M2 12h5M17 12h5',
  x: 'M6 6l12 12M18 6L6 18',
  menu: 'M4 7h16M4 12h16M4 17h16',
  play: 'M8 5.5v13l10-6.5z',
  pause: 'M8 5h3v14H8zM13 5h3v14h-3z',
  layers: 'M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5',
  cloud: 'M7 18a4.5 4.5 0 0 1-.4-9A6 6 0 0 1 18 9.6 4.2 4.2 0 0 1 17.5 18z',
  database: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  server: 'M4 4h16v6H4zM4 14h16v6H4zM7.5 7h.01M7.5 17h.01',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
  cpu: 'M7 7h10v10H7zM10 10h4v4h-4zM9.5 3v4M14.5 3v4M9.5 17v4M14.5 17v4M3 9.5h4M3 14.5h4M17 9.5h4M17 14.5h4',
  antenna: 'M12 10v11M8 21h8M8.5 6.5a5 5 0 0 1 7 0M6 4a8.5 8.5 0 0 1 12 0M12 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  warning: 'M12 3.5l9.5 16.5h-19L12 3.5zM12 10v4.5M12 17.2v.3',
  'wifi-off': 'M3 3l18 18M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 4-2.5M19 13a10 10 0 0 0-2.4-1.9M2 9.5a15 15 0 0 1 5-3M12 20h.01',
  refresh: 'M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  'gps-fix': 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM12 2v3M12 19v3M2 12h3M19 12h3',
}

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName
  size?: number
  title?: string
}

export default function Icon({ name, size = 20, title, className, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}
