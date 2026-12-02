import { useState } from 'react'
import Icon, { type IconName } from '../../components/icons/Icon'
import { useReducedMotion } from '../../hooks/useReducedMotion'

type Zone = 'space' | 'buoy' | 'network' | 'cloud' | 'screen'
type NodeStatus = 'physics' | 'proposed' | 'future' | 'demo'

interface ArchNode {
  id: string
  zone: Zone
  icon: IconName
  title: string
  short: string
  detail: string
  status: NodeStatus
}

const NODES: ArchNode[] = [
  {
    id: 'satellites',
    zone: 'space',
    icon: 'satellite',
    title: 'GPS satellites',
    short: 'Broadcast signals',
    detail: 'Navigation satellites continuously broadcast timing signals. They do not receive anything from the buoy and do not know it exists.',
    status: 'physics',
  },
  {
    id: 'gnss',
    zone: 'buoy',
    icon: 'antenna',
    title: 'GNSS receiver',
    short: 'Calculates position',
    detail: 'The GPS antenna under the dome feeds the GNSS receiver, which calculates latitude and longitude from several satellite signals. GPS is receive-only: the position stays inside the buoy until something sends it.',
    status: 'proposed',
  },
  {
    id: 'esp32',
    zone: 'buoy',
    icon: 'cpu',
    title: 'ESP32 controller',
    short: 'Decides when to report',
    detail: 'The controller reads the position and battery level, packages them into a short message, and decides how often to send it so the battery lasts longer.',
    status: 'proposed',
  },
  {
    id: 'lte',
    zone: 'network',
    icon: 'signal',
    title: '4G LTE network',
    short: 'Carries the message',
    detail: 'The modem sends the message over the mobile network. This only works where a mobile signal reaches the buoy, and coverage at sea can be limited or absent further from the coast.',
    status: 'proposed',
  },
  {
    id: 'internet',
    zone: 'network',
    icon: 'globe',
    title: 'Internet',
    short: 'Routes to the server',
    detail: 'From the mobile network, the message travels over the internet to the project’s server.',
    status: 'future',
  },
  {
    id: 'api',
    zone: 'cloud',
    icon: 'server',
    title: 'Secure backend API',
    short: 'Checks and accepts reports',
    detail: 'A server endpoint would check that each report really comes from a registered buoy (for example with a device key) before accepting it.',
    status: 'future',
  },
  {
    id: 'db',
    zone: 'cloud',
    icon: 'database',
    title: 'Database',
    short: 'Keeps position history',
    detail: 'Each accepted report would be stored with its time, so the last known position is available even when the buoy is out of coverage.',
    status: 'future',
  },
  {
    id: 'web',
    zone: 'screen',
    icon: 'pin',
    title: 'Tracking website',
    short: 'Shows where the net is',
    detail: 'The GPS Map page on this site is built so a real data source can replace the demonstration data later, without redesigning the page.',
    status: 'demo',
  },
]

const ZONES: { id: Zone; label: string }[] = [
  { id: 'space', label: 'Space' },
  { id: 'buoy', label: 'Inside the buoy' },
  { id: 'network', label: 'Network' },
  { id: 'cloud', label: 'Server' },
  { id: 'screen', label: 'Screen' },
]

const STATUS: Record<NodeStatus, { label: string; cls: string }> = {
  physics: { label: 'Existing system', cls: 'badge-reference' },
  proposed: { label: 'Proposed hardware', cls: 'badge-proposed' },
  future: { label: 'Future work', cls: 'badge-candidate' },
  demo: { label: 'Demo on this site', cls: 'badge-demo' },
}

/** Interactive pipeline from satellites to the tracking map. */
export default function SystemArchitecture() {
  const reduced = useReducedMotion()
  const [active, setActive] = useState('gnss')
  const [animate, setAnimate] = useState(true)
  const node = NODES.find((n) => n.id === active)!
  const flowing = animate && !reduced

  return (
    <div className="grid gap-4">
      <div className="panel overflow-hidden p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="t-label text-fog">Select a stage to read what it does</p>
          {!reduced && (
            <button type="button" className="btn btn-secondary btn-sm" aria-pressed={animate} onClick={() => setAnimate((a) => !a)}>
              <Icon name={animate ? 'pause' : 'play'} size={16} />
              {animate ? 'Pause data flow' : 'Play data flow'}
            </button>
          )}
        </div>
        <ol className="relative grid gap-2 md:grid-cols-8 md:gap-0" aria-label="Data path from satellites to the map">
          {NODES.map((n, i) => {
            const on = n.id === active
            const zoneStart = i === 0 || NODES[i - 1].zone !== n.zone
            return (
              <li key={n.id} className="relative md:px-1.5">
                {zoneStart && (
                  <span className="t-label mb-2 hidden whitespace-nowrap text-fog md:block">{ZONES.find((z) => z.id === n.zone)!.label}</span>
                )}
                {!zoneStart && <span className="mb-2 hidden h-[1.06rem] md:block" aria-hidden="true" />}
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setActive(n.id)}
                  className={`group relative flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors md:min-h-[8.5rem] md:flex-col md:items-start md:justify-between ${
                    on ? 'bg-paper text-ink' : 'bg-white/[0.04] text-paper hover:bg-white/[0.08]'
                  }`}
                >
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${on ? 'bg-ink text-buoy' : 'bg-white/[0.06] text-ocean-200'}`}>
                    <Icon name={n.icon} size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.9rem] font-semibold leading-tight">{n.title}</span>
                    <span className={`t-small block leading-snug ${on ? 'text-ink/65' : 'text-fog'}`}>{n.short}</span>
                  </span>
                </button>
                {/* connector to the next stage */}
                {i < NODES.length - 1 && (
                  <svg
                    aria-hidden="true"
                    className="absolute left-7 top-full z-10 h-2 w-px overflow-visible md:left-auto md:right-[-0.5rem] md:top-[calc(50%+0.8rem)] md:h-px md:w-4"
                  >
                    <line x1="0" y1="0" x2="0" y2="8" className={`md:hidden ${flowing ? 'dash-flow' : ''}`} stroke="#f2be22" strokeWidth="1.5" />
                    <line x1="0" y1="0" x2="16" y2="0" className={`hidden md:block ${flowing ? 'dash-flow' : ''}`} stroke="#f2be22" strokeWidth="1.5" />
                  </svg>
                )}
              </li>
            )
          })}
        </ol>
      </div>

      <div className="panel grid gap-4 p-5 sm:grid-cols-[auto_1fr] sm:items-start sm:gap-6 sm:p-6" aria-live="polite">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.06] text-buoy">
          <Icon name={node.icon} size={24} />
        </span>
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="t-h3 text-paper">{node.title}</h3>
            <span className={`badge ${STATUS[node.status].cls}`}>{STATUS[node.status].label}</span>
          </div>
          <p className="t-body mt-2 max-w-[70ch] text-mist">{node.detail}</p>
        </div>
      </div>
    </div>
  )
}
