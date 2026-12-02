import Icon from '../../../components/icons/Icon'
import { WIRE_COLOR, WIRE_KIND_LABEL, type WireKind } from '../model/wiring'

const KINDS: WireKind[] = ['power', 'ground', 'data', 'rf']

interface WiringLegendProps {
  hidden: WireKind[]
  flow: boolean
  onToggleKind: (k: WireKind) => void
  onToggleFlow: () => void
  compact?: boolean
}

/** Legend that doubles as a filter for the wiring view. */
export default function WiringLegend({ hidden, flow, onToggleKind, onToggleFlow, compact }: WiringLegendProps) {
  return (
    <div className={compact ? '' : 'panel p-3'} role="group" aria-label="Wiring legend and filters">
      {!compact && <p className="t-label px-1 pb-2 text-fog">Wiring legend: tap to show or hide</p>}
      <div className="flex flex-wrap gap-1.5">
        {KINDS.map((k) => {
          const on = !hidden.includes(k)
          return (
            <button
              key={k}
              type="button"
              aria-pressed={on}
              onClick={() => onToggleKind(k)}
              className={`flex min-h-10 items-center gap-2 rounded-lg px-3 text-[0.82rem] font-medium transition-colors ${
                on ? 'bg-white/[0.08] text-paper' : 'text-fog/70 line-through'
              }`}
            >
              <span
                className="h-[3px] w-5 rounded-full"
                style={{ background: WIRE_COLOR[k], opacity: on ? 1 : 0.35 }}
                aria-hidden="true"
              />
              {WIRE_KIND_LABEL[k]}
            </button>
          )
        })}
        <button
          type="button"
          aria-pressed={flow}
          onClick={onToggleFlow}
          className={`flex min-h-10 items-center gap-2 rounded-lg px-3 text-[0.82rem] font-semibold transition-colors ${
            flow ? 'bg-paper text-ink' : 'bg-white/[0.08] text-paper'
          }`}
        >
          <Icon name={flow ? 'pause' : 'play'} size={16} />
          {flow ? 'Signal flow on' : 'Animate signal flow'}
        </button>
      </div>
    </div>
  )
}
