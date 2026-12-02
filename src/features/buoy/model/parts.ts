/**
 * Component registry for the Smart GPS Buoy concept model.
 *
 * Status meanings
 *  - reference: part of the team's prototype design drawings
 *  - proposed:  proposed for the V2 internal architecture, not yet chosen
 *  - candidate: a specific candidate part that still has to be checked for
 *               fit, power and availability
 *
 * Nothing here has been built or validated. Descriptions explain intended
 * function only: no ratings, capacities, ranges or pin assignments are given.
 */

export type Category = 'mechanical' | 'electronics' | 'positioning' | 'power' | 'lighting' | 'wiring'
export type Status = 'reference' | 'proposed' | 'candidate'
/** Which sub-assembly a part travels with when the housing is opened. */
export type OpenGroup = 'cap' | 'sleeve' | 'core'

export type MeshId =
  | 'dome'
  | 'dome-seal'
  | 'bezel'
  | 'solar-panel'
  | 'gnss-antenna'
  | 'led-diffuser'
  | 'upper-housing'
  | 'led-pcb'
  | 'lte-antenna'
  | 'main-board'
  | 'esp32'
  | 'cell-module'
  | 'sim'
  | 'internal-frame'
  | 'power-board'
  | 'charge-controller'
  | 'regulator'
  | 'body-seal'
  | 'bms'
  | 'battery'
  | 'lower-housing'
  | 'mount-bracket'
  | 'attachment-ring'

export type InventoryId = MeshId | 'gnss-receiver' | 'lte-modem' | 'harness' | 'connectors'

export interface MeshDef {
  id: MeshId
  /** Offset in Exploded View, in mm. */
  explode: [number, number, number]
  open: OpenGroup
}

export interface InventoryItem {
  id: InventoryId
  name: string
  category: Category
  status: Status
  /** Mesh(es) highlighted when this item is selected. */
  meshes: MeshId[] | 'cables' | 'connectors'
  purpose: string
  connects: string
  role: string
  plain: string
  /** Extra caution shown in the inspector. */
  note?: string
}

export const CATEGORY_LABEL: Record<Category, string> = {
  mechanical: 'Mechanical structure',
  electronics: 'Electronics',
  positioning: 'Positioning and communication',
  power: 'Power system',
  lighting: 'Lighting',
  wiring: 'Wiring and connections',
}

export const CATEGORY_ORDER: Category[] = [
  'mechanical',
  'electronics',
  'positioning',
  'power',
  'lighting',
  'wiring',
]

export const STATUS_LABEL: Record<Status, string> = {
  reference: 'Prototype design',
  proposed: 'Proposed',
  candidate: 'Candidate part',
}

/* -------------------------------------------------------------------- */
/* Meshes: how each physical part moves                                  */
/* -------------------------------------------------------------------- */
export const MESHES: MeshDef[] = [
  { id: 'dome', explode: [0, 215, 0], open: 'cap' },
  { id: 'gnss-antenna', explode: [0, 195, 0], open: 'cap' },
  { id: 'solar-panel', explode: [0, 185, 0], open: 'cap' },
  { id: 'dome-seal', explode: [0, 177, 0], open: 'cap' },
  { id: 'bezel', explode: [0, 170, 0], open: 'cap' },
  { id: 'led-diffuser', explode: [0, 160, 0], open: 'sleeve' },
  { id: 'upper-housing', explode: [0, 140, 0], open: 'sleeve' },
  { id: 'led-pcb', explode: [0, 62, 0], open: 'core' },
  { id: 'lte-antenna', explode: [-58, 34, 0], open: 'core' },
  { id: 'main-board', explode: [0, 40, 0], open: 'core' },
  { id: 'esp32', explode: [0, 40, 0], open: 'core' },
  { id: 'cell-module', explode: [0, 40, 0], open: 'core' },
  { id: 'sim', explode: [0, 40, 0], open: 'core' },
  { id: 'internal-frame', explode: [0, 16, 0], open: 'core' },
  { id: 'power-board', explode: [0, 16, 0], open: 'core' },
  { id: 'charge-controller', explode: [0, 16, 0], open: 'core' },
  { id: 'regulator', explode: [0, 16, 0], open: 'core' },
  { id: 'body-seal', explode: [0, 0, 0], open: 'core' },
  { id: 'bms', explode: [0, -8, 0], open: 'core' },
  { id: 'battery', explode: [0, -18, 0], open: 'core' },
  { id: 'lower-housing', explode: [0, -100, 0], open: 'core' },
  { id: 'mount-bracket', explode: [0, -126, 0], open: 'core' },
  { id: 'attachment-ring', explode: [0, -150, 0], open: 'core' },
]

export const MESH_BY_ID = Object.fromEntries(MESHES.map((m) => [m.id, m])) as Record<MeshId, MeshDef>

/* -------------------------------------------------------------------- */
/* Inventory: what visitors can inspect                                  */
/* -------------------------------------------------------------------- */
export const INVENTORY: InventoryItem[] = [
  // ---------------- Mechanical structure ----------------
  {
    id: 'dome',
    name: 'Transparent protective dome',
    category: 'mechanical',
    status: 'reference',
    meshes: ['dome'],
    purpose: 'A clear, curved cover that keeps spray and rain off the solar panel and GPS antenna while letting sunlight and satellite signals through.',
    connects: 'Sits on the dome seal and is held down by the retaining bezel.',
    role: 'Top of the sealed enclosure. It is the first barrier against water and impact at the top of the buoy.',
    plain: 'Think of it as a clear umbrella for the parts that need to see the sky.',
  },
  {
    id: 'bezel',
    name: 'Dome retaining bezel and screws',
    category: 'mechanical',
    status: 'reference',
    meshes: ['bezel'],
    purpose: 'A rigid ring that clamps the dome onto its seal with a set of screws.',
    connects: 'Screws into the top of the upper housing; presses on the dome flange.',
    role: 'Provides even clamping pressure so the dome seal can do its job, and lets the top be removed for maintenance.',
    plain: 'The lid ring: unscrew it to lift the dome off.',
  },
  {
    id: 'upper-housing',
    name: 'Upper housing (yellow)',
    category: 'mechanical',
    status: 'reference',
    meshes: ['upper-housing'],
    purpose: 'The bright yellow shell around the electronics bay. It protects the boards and makes the buoy easy to see on the water.',
    connects: 'Joins the lower housing at the body seal; carries the LED diffuser and the dome bezel.',
    role: 'Main structural shell above the waterline and the most visible surface of the buoy.',
    plain: 'The yellow body you see floating — bright so boats can spot it.',
  },
  {
    id: 'lower-housing',
    name: 'Lower housing (black)',
    category: 'mechanical',
    status: 'reference',
    meshes: ['lower-housing'],
    purpose: 'The black lower shell that holds the battery low in the buoy and sits below the waterline.',
    connects: 'Joins the upper housing at the body seal; the mounting bracket bolts to its base.',
    role: 'Keeping the heaviest part (the battery) here lowers the centre of gravity so the buoy floats upright with the antenna facing the sky.',
    plain: 'The heavy bottom half — like the weight at the bottom of a roly-poly toy, it keeps the buoy standing up.',
    note: 'Buoyancy and stability have not been calculated or tested.',
  },
  {
    id: 'internal-frame',
    name: 'Internal mounting frame',
    category: 'mechanical',
    status: 'reference',
    meshes: ['internal-frame'],
    purpose: 'A rigid skeleton of rings, rails and standoffs that holds the circuit boards, LED ring and LTE antenna in place.',
    connects: 'Stands on the bulkhead; carries the power board, main board and LED ring.',
    role: 'Stops parts from moving when the buoy is thrown around by waves, and keeps them away from the shell walls.',
    plain: 'A shelf unit inside the buoy that every board is screwed onto.',
  },
  {
    id: 'dome-seal',
    name: 'Dome seal (O-ring)',
    category: 'mechanical',
    status: 'reference',
    meshes: ['dome-seal'],
    purpose: 'A rubber O-ring compressed between the dome and the housing to keep water out of the top joint.',
    connects: 'Sits in a groove under the dome flange, clamped by the bezel.',
    role: 'One of the sealing interfaces that would need to pass a water-ingress test.',
    plain: 'A rubber ring that squeezes shut like the seal on a food container.',
    note: 'An IP67-type rating is a design target only. It has not been tested or certified.',
  },
  {
    id: 'body-seal',
    name: 'Body seal, bulkhead and cable grommet',
    category: 'mechanical',
    status: 'reference',
    meshes: ['body-seal'],
    purpose: 'An O-ring at the joint between the upper and lower housings, plus a bulkhead plate with a sealed grommet where the battery cable passes through.',
    connects: 'Between the yellow and black housings; the battery leads pass through the grommet.',
    role: 'Separates the battery bay from the electronics bay and seals the main body joint.',
    plain: 'A watertight wall in the middle of the buoy with a rubber plug for the wires.',
    note: 'Sealing performance is a design target, not a tested result.',
  },
  {
    id: 'mount-bracket',
    name: 'Mounting bracket and bolts',
    category: 'mechanical',
    status: 'reference',
    meshes: ['mount-bracket'],
    purpose: 'A stainless base plate with a pad-eye, bolted to the bottom of the lower housing.',
    connects: 'Bolts to the lower housing; the attachment ring passes through the pad-eye.',
    role: 'Spreads the pulling force from the net line across the base of the housing.',
    plain: 'The metal plate that lets the buoy be pulled by the net without cracking the plastic.',
  },
  {
    id: 'attachment-ring',
    name: 'Metal attachment ring',
    category: 'mechanical',
    status: 'reference',
    meshes: ['attachment-ring'],
    purpose: 'The stainless ring at the very bottom where the line to the fishing net is tied or clipped.',
    connects: 'Passes through the pad-eye on the mounting bracket.',
    role: 'The only connection between the buoy and the net it marks.',
    plain: 'Where the rope from the net is tied.',
  },

  // ---------------- Electronics ----------------
  {
    id: 'main-board',
    name: 'Concept main board',
    category: 'electronics',
    status: 'proposed',
    meshes: ['main-board'],
    purpose: 'A compact circuit board carrying the ESP32 controller, the LTE/GNSS module, the SIM holder, antenna connectors and a USB-C service port.',
    connects: 'Powered by the power board; linked to both antennas, the SIM and the LED ring.',
    role: 'The “brain board”: everything that thinks or talks lives here.',
    plain: 'The main circuit board — like the motherboard in a phone.',
    note: 'The LILYGO T-SIM7600G-H development board is listed at about 111 × 33 mm, longer than the roughly 75 mm inside the housing, so it would not lie flat in this space. This is a conceptual compact board built around the same kind of parts (an LTE/GNSS module of about 30 × 30 mm and an ESP32 module). It is not a confirmed fit.',
  },
  {
    id: 'esp32',
    name: 'ESP32 microcontroller',
    category: 'electronics',
    status: 'candidate',
    meshes: ['esp32'],
    purpose: 'The small computer that runs the buoy’s program: it reads the position, decides when to send it, and controls the LED ring.',
    connects: 'Talks to the LTE/GNSS module over a serial data link; drives the LED ring; reads the battery level.',
    role: 'Coordinates the whole device and can put parts to sleep between reports to save energy.',
    plain: 'The little computer that tells every other part what to do and when.',
  },

  // ---------------- Positioning and communication ----------------
  {
    id: 'gnss-antenna',
    name: 'GPS / GNSS antenna',
    category: 'positioning',
    status: 'reference',
    meshes: ['gnss-antenna'],
    purpose: 'A white ceramic patch antenna on a short mounting post, facing straight up under the dome.',
    connects: 'Thin coaxial cable down to the GNSS input on the LTE/GNSS module.',
    role: 'Collects signals from navigation satellites. It is placed at the highest point so the sky view is as clear as possible.',
    plain: 'The “ear” that listens to satellites so the buoy can work out where it is.',
  },
  {
    id: 'gnss-receiver',
    name: 'GNSS receiver (inside LTE/GNSS module)',
    category: 'positioning',
    status: 'candidate',
    meshes: ['cell-module'],
    purpose: 'Turns satellite signals from the GPS antenna into a latitude and longitude.',
    connects: 'GPS antenna in; position data out to the ESP32.',
    role: 'Works out the position. On SIM7600G-H-class modules the GNSS receiver is built into the same module as the LTE modem, so it is shown once.',
    plain: 'The part that does the maths to turn satellite signals into a map position.',
    note: 'Integrated with the LTE modem in one module; not a separate chip.',
  },
  {
    id: 'lte-modem',
    name: '4G LTE modem (inside LTE/GNSS module)',
    category: 'positioning',
    status: 'candidate',
    meshes: ['cell-module'],
    purpose: 'Sends the buoy’s position over the mobile network to an internet server.',
    connects: 'ESP32 (data), SIM card, LTE antenna.',
    role: 'The link from the sea to the internet. It only works where a mobile network can be reached.',
    plain: 'A tiny phone that sends a text-like message with the buoy’s position.',
    note: 'Offshore mobile coverage is limited and varies by location. Range has not been tested.',
  },
  {
    id: 'lte-antenna',
    name: 'LTE antenna',
    category: 'positioning',
    status: 'proposed',
    meshes: ['lte-antenna'],
    purpose: 'A flexible printed antenna mounted vertically on the frame, high in the yellow housing and above the waterline.',
    connects: 'Coaxial cable to the LTE antenna connector on the main board.',
    role: 'Sends and receives mobile-network signals. Water blocks radio, so it must stay above the waterline.',
    plain: 'The aerial the modem uses to reach the phone network.',
  },
  {
    id: 'sim',
    name: 'SIM card and holder',
    category: 'positioning',
    status: 'proposed',
    meshes: ['sim'],
    purpose: 'A nano-SIM in a holder on the main board that identifies the buoy on the mobile network.',
    connects: 'Directly to the LTE modem through board traces.',
    role: 'Gives the modem permission to use a mobile network. A data plan would be needed.',
    plain: 'The same kind of SIM card that goes in a phone.',
  },

  // ---------------- Power ----------------
  {
    id: 'solar-panel',
    name: 'Solar panel (photovoltaic cells)',
    category: 'power',
    status: 'reference',
    meshes: ['solar-panel'],
    purpose: 'Dark blue photovoltaic cells under the dome that turn sunlight into electricity.',
    connects: 'Positive and ground wires to the solar charge controller.',
    role: 'Tops up the battery during the day so the buoy can keep reporting for longer.',
    plain: 'A small solar panel, like on a garden light, that recharges the battery.',
    note: 'Energy generated versus energy used has not been calculated.',
  },
  {
    id: 'power-board',
    name: 'Power board',
    category: 'power',
    status: 'proposed',
    meshes: ['power-board'],
    purpose: 'A second circuit board that carries the solar charge controller and the voltage regulator.',
    connects: 'Solar panel and battery in; regulated power out to the main board.',
    role: 'Keeps power handling separate from the radio electronics.',
    plain: 'The board that manages charging and power.',
  },
  {
    id: 'charge-controller',
    name: 'Solar charge controller',
    category: 'power',
    status: 'proposed',
    meshes: ['charge-controller'],
    purpose: 'Controls how the solar panel charges the lithium-ion battery so it is charged safely and not overcharged.',
    connects: 'Solar panel in; battery (through the protection circuit) out.',
    role: 'The gatekeeper between the sun and the battery.',
    plain: 'Makes sure the solar panel fills the battery safely.',
  },
  {
    id: 'regulator',
    name: 'Voltage regulation circuit',
    category: 'power',
    status: 'proposed',
    meshes: ['regulator'],
    purpose: 'Converts the battery’s changing voltage into steady supply rails for the controller and modem.',
    connects: 'Battery in; main board out.',
    role: 'Radio modems draw short bursts of current, so a stable supply is essential for reliable transmission.',
    plain: 'Smooths the battery power into the steady power electronics need.',
    note: 'Exact supply voltages depend on the final parts and are not specified here.',
  },
  {
    id: 'battery',
    name: 'Lithium-ion battery pack',
    category: 'power',
    status: 'proposed',
    meshes: ['battery'],
    purpose: 'Two cylindrical lithium-ion cells in a holder, lying across the bottom of the lower housing.',
    connects: 'Battery protection circuit; then the charge controller and regulator.',
    role: 'Stores energy for the night and cloudy days. Its weight low in the buoy also helps keep it upright.',
    plain: 'The rechargeable battery — like a phone battery, in two cells.',
    note: 'Cell type, capacity and battery life are not decided. The fit in an 80 mm housing still has to be checked.',
  },
  {
    id: 'bms',
    name: 'Battery protection circuit',
    category: 'power',
    status: 'proposed',
    meshes: ['bms'],
    purpose: 'A small board on the battery pack that disconnects the cells if they are over-charged, over-discharged or short-circuited.',
    connects: 'Battery cells in; battery leads up through the grommet to the power board.',
    role: 'A safety guard for the lithium-ion cells.',
    plain: 'A safety switch that protects the battery from damage.',
  },

  // ---------------- Lighting ----------------
  {
    id: 'led-pcb',
    name: 'LED ring board',
    category: 'lighting',
    status: 'proposed',
    meshes: ['led-pcb'],
    purpose: 'A ring-shaped circuit board with LEDs facing outwards around the top of the housing.',
    connects: 'Power and an on/off control line from the main board.',
    role: 'Makes the buoy visible at night when the boat is close to the reported position.',
    plain: 'A ring of small lights so the buoy can be found in the dark.',
  },
  {
    id: 'led-diffuser',
    name: 'LED ring diffuser',
    category: 'lighting',
    status: 'reference',
    meshes: ['led-diffuser'],
    purpose: 'A frosted translucent band that spreads the LED light evenly around the buoy and seals the light window.',
    connects: 'Part of the upper housing, in front of the LED ring board.',
    role: 'Turns individual LED points into a continuous glowing ring visible from every direction.',
    plain: 'Frosted plastic that makes the lights glow evenly.',
  },

  // ---------------- Wiring and connections ----------------
  {
    id: 'harness',
    name: 'Wiring harness',
    category: 'wiring',
    status: 'proposed',
    meshes: 'cables',
    purpose: 'The set of cables that carry power, data and antenna signals between the parts.',
    connects: 'Solar panel, power board, battery, main board, antennas and LED ring.',
    role: 'Organised routes and service loops let the buoy be opened without unplugging everything.',
    plain: 'The wires that connect everything. Switch to Wiring to inspect each one.',
    note: 'Conceptual routing, not a verified electrical schematic.',
  },
  {
    id: 'connectors',
    name: 'Connectors',
    category: 'wiring',
    status: 'proposed',
    meshes: 'connectors',
    purpose: 'Small locking wire-to-board connectors for power and LEDs, and miniature coaxial connectors for the antennas.',
    connects: 'Each cable end to its board.',
    role: 'Let boards be replaced during maintenance without soldering.',
    plain: 'Plugs at the end of each wire.',
    note: 'Connector types and compatibility are not confirmed.',
  },
]

export const INVENTORY_BY_ID = Object.fromEntries(INVENTORY.map((i) => [i.id, i])) as Record<
  InventoryId,
  InventoryItem
>
