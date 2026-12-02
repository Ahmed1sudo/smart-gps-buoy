import Icon from '../../../components/icons/Icon'
import { CATEGORY_LABEL, INVENTORY_BY_ID } from '../model/parts'
import { WIRE_BY_ID, WIRE_COLOR, WIRE_KIND_LABEL } from '../model/wiring'
import type { Selection, ViewMode } from '../scene/studioTypes'
import StatusBadge from './StatusBadge'

interface InspectorProps {
  selected: Selection
  mode: ViewMode
  onClear: () => void
  onShowWiring: () => void
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-white/8 py-3 first:border-t-0 first:pt-0">
      <dt className="t-label text-fog">{label}</dt>
      <dd className="t-small text-paper/90">{children}</dd>
    </div>
  )
}

/** Detail card for the selected component or cable. */
export default function Inspector({ selected, mode, onClear, onShowWiring }: InspectorProps) {
  if (!selected) {
    return (
      <div className="panel p-5" aria-live="polite">
        <p className="t-label text-fog">Inspector</p>
        <h2 className="t-h3 mt-1.5 text-paper">Select a component</h2>
        <p className="t-small mt-2 text-mist">
          Click a part on the model, or choose one from the list. The camera moves to it and the
          rest of the buoy fades back so you can see what it is and what it connects to.
        </p>
      </div>
    )
  }

  if (selected.type === 'wire') {
    const w = WIRE_BY_ID[selected.id]
    return (
      <div className="panel p-5" aria-live="polite">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="t-label flex items-center gap-2 text-fog">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: WIRE_COLOR[w.kind] }} aria-hidden="true" />
              {WIRE_KIND_LABEL[w.kind]}
              {w.onBoard && <span className="text-fog/80">· circuit-board trace</span>}
            </p>
            <h2 className="t-h3 mt-1.5 text-paper">{w.name}</h2>
          </div>
          <button type="button" className="icon-btn shrink-0" onClick={onClear} aria-label="Clear selection">
            <Icon name="x" size={18} />
          </button>
        </div>
        <dl className="mt-4">
          <Row label="From → to">
            {w.from} <span className="text-fog">→</span> {w.to}
          </Row>
          <Row label="What it carries">{w.purpose}</Row>
        </dl>
        <p className="t-small mt-3 flex gap-2 rounded-lg bg-white/5 p-3 text-mist">
          <Icon name="info" size={18} className="mt-0.5 shrink-0" />
          Conceptual connection, not a verified schematic. No pin assignments, voltages or ratings
          are implied.
        </p>
      </div>
    )
  }

  const item = INVENTORY_BY_ID[selected.id]
  return (
    <div className="panel p-5" aria-live="polite">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="t-label text-fog">{CATEGORY_LABEL[item.category]}</p>
          <h2 className="t-h3 mt-1.5 text-paper">{item.name}</h2>
          <div className="mt-2">
            <StatusBadge status={item.status} />
          </div>
        </div>
        <button type="button" className="icon-btn shrink-0" onClick={onClear} aria-label="Clear selection">
          <Icon name="x" size={18} />
        </button>
      </div>
      <p className="t-body mt-4 text-paper">{item.plain}</p>
      <dl className="mt-4">
        <Row label="Purpose">{item.purpose}</Row>
        <Row label="Connects to">{item.connects}</Row>
        <Row label="Role in the system">{item.role}</Row>
      </dl>
      {item.note && (
        <p className="t-small mt-3 flex gap-2 rounded-lg bg-buoy/10 p-3 text-[#f3dc93]">
          <Icon name="warning" size={18} className="mt-0.5 shrink-0" />
          {item.note}
        </p>
      )}
      {item.meshes === 'cables' && mode !== 'wiring' && (
        <button type="button" className="btn btn-secondary btn-sm mt-4" onClick={onShowWiring}>
          <Icon name="wiring" size={18} />
          Show Wiring view
        </button>
      )}
    </div>
  )
}
