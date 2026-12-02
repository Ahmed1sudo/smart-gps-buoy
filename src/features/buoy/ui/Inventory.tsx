import { useState } from 'react'
import Icon from '../../../components/icons/Icon'
import { CATEGORY_LABEL, CATEGORY_ORDER, INVENTORY, type Category, type InventoryId } from '../model/parts'
import type { Selection } from '../scene/studioTypes'

const STATUS_DOT: Record<string, string> = {
  reference: 'bg-ok',
  proposed: 'bg-[#3fa9f5]',
  candidate: 'bg-buoy',
}

interface InventoryProps {
  selected: Selection
  onSelect: (id: InventoryId) => void
}

/** Component explorer grouped by engineering category. */
export default function Inventory({ selected, onSelect }: InventoryProps) {
  const [openCats, setOpenCats] = useState<Category[]>(CATEGORY_ORDER)
  const selectedId = selected?.type === 'part' ? selected.id : null

  const toggle = (c: Category) =>
    setOpenCats((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]))

  return (
    <nav aria-label="Component inventory">
      <div className="flex items-baseline justify-between">
        <h2 className="t-label text-fog">Component inventory</h2>
        <span className="t-small t-mono text-fog">{INVENTORY.length} items</span>
      </div>
      <ul className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-1.5">
        {CATEGORY_ORDER.map((cat) => {
          const items = INVENTORY.filter((i) => i.category === cat)
          const open = openCats.includes(cat)
          const id = `cat-${cat}`
          return (
            <li key={cat} className="rounded-xl bg-white/[0.03] shadow-[inset_0_0_0_1px_rgb(194_204_213/0.08)]">
              <button
                type="button"
                className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => toggle(cat)}
              >
                <span className="t-label text-[0.9rem] text-paper">{CATEGORY_LABEL[cat]}</span>
                <span className="flex items-center gap-2 text-fog">
                  <span className="t-mono text-xs">{items.length}</span>
                  <Icon name="chevron-down" size={18} className={`transition-transform duration-300 ${open ? '' : '-rotate-90'}`} />
                </span>
              </button>
              <ul id={id} hidden={!open} className="px-2 pb-2">
                {items.map((item) => {
                  const active = selectedId === item.id
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSelect(item.id)}
                        className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 text-left text-[0.9rem] transition-colors ${
                          active ? 'bg-paper text-ink' : 'text-mist hover:bg-white/[0.06] hover:text-paper'
                        }`}
                      >
                        <span className={`h-2 w-2 shrink-0 rounded-full ${STATUS_DOT[item.status]}`} aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate">{item.name}</span>
                        {active && <Icon name="crosshair" size={16} />}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </li>
          )
        })}
      </ul>
      <ul className="t-small mt-4 grid gap-1.5 text-fog" aria-label="Status key">
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-ok" aria-hidden="true" />
          <span><span className="text-mist">Prototype design:</span> shown in the team’s concept drawings</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#3fa9f5]" aria-hidden="true" />
          <span><span className="text-mist">Proposed:</span> suggested for V2, not chosen yet</span>
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-buoy" aria-hidden="true" />
          <span><span className="text-mist">Candidate part:</span> fit and power still to be checked</span>
        </li>
      </ul>
      <p className="t-small mt-3 text-fog">No hardware in this model has been built or validated yet.</p>
    </nav>
  )
}
