// Shopping inventory for the 2026 outdoor lighting plan.
// Quantities and estimated prices come from the project report (planning estimates, Dec 2026).
// "look" lists are buying guidance: what a good item for this house should have.

const amazon = q => 'https://www.amazon.com/s?k=' + encodeURIComponent(q);

export const CATEGORIES = [
  { id: 'roof', name: 'Permanent roof lighting', note: 'Installed once by a roofline installer; stays up year-round.' },
  { id: 'nets', name: 'Shrub net lights', note: 'Green wire, outdoor-rated, steady warm white. Cover the street-visible faces first.' },
  { id: 'entry', name: 'Entrance, windows and walkway', note: 'DIY at ground level; remove after the holidays.' },
  { id: 'power', name: 'Seasonal power accessories', note: 'For the shrub nets and decor. Keep every connection off the ground.' },
];

export const ITEMS = [
  {
    id: 'roof-kit', cat: 'roof', name: 'ASAHOM Permanent Outdoor Lights Pro Gen 2, black, 100 ft',
    qty: 1, unit: 'kit', price: 182.99,
    specs: ['100 ft, 72 LEDs (one every ~1.4 ft)', 'Listing claims 5,040 lm, IP67, UL Listed', 'Cuttable; WLED-integrated controller and app',
      'Kit reportedly includes 12 ft of lighting extensions (one 6 ft, two 3 ft)', 'Two outputs: Output 1 runs A1 → A2 → A3, Output 2 runs B'],
    look: ['Black housing so the fixtures disappear behind the dark fascia', 'Confirm the 100 ft size and black colour at checkout',
      'Covers the 70–79 ft lit length with margin; check the manual for per-output limits'],
    link: amazon('ASAHOM Permanent Outdoor Lights Pro Gen 2 100ft black'),
    linkText: 'Find the selected kit',
  },
  {
    id: 'mount-hw', cat: 'roof', name: 'Mounting hardware allowance (black screws, clips, channels)',
    qty: 1, unit: 'lot', price: 15,
    specs: ['Generic stainless or coated screws, black cable clips and channels', 'Installer sources locally'],
    look: ['Black finish to match the fixtures', 'Screw into the fascia lip; never through copper, gutters or shingles'],
    link: amazon('black outdoor cable clips permanent lights mounting'),
    linkText: 'Browse clips',
  },
  {
    id: 'ext-cables', cat: 'roof', name: 'ASAHOM Gen 2 extension cables (conditional)',
    qty: 3, unit: 'cables', price: 35, conditional: true,
    specs: ['One 12 ft + two 6 ft', 'Black, S1080-compatible Gen 2 connectors', 'Covers the 19–30 ft of unlit routing (controller → A1, A1 → A2, A2 → A3 drop, controller → B)'],
    look: ['Buy only after the installer confirms the lengths', 'Must be Gen 2 compatible; other brands will not connect',
      'Stay within the manufacturer’s per-run extension limit'],
    link: amazon('ASAHOM Gen 2 extension cable permanent outdoor lights'),
    linkText: 'Find Gen 2 extensions',
  },
  {
    id: 'nets', cat: 'nets', name: 'Net lights, 4 × 6 ft, 150 LED, warm white',
    qty: 10, unit: 'nets', price: 147.80, each: 14.78,
    specs: ['Tall 6 ft bush left of the bay: 3 nets', 'Small bushes under the bay window: 2 nets', 'Rounded shrubs right of the entrance: 3 nets',
      'Large spreading shrub: 1 net', 'Outer corner shrub: 1 net'],
    look: ['Green wire (disappears into the foliage)', 'Steady warm white, not flashing', 'Outdoor-rated, end-to-end connectable',
      'Check how many nets can be linked on one plug'],
    link: amazon('4x6 ft net lights 150 LED warm white green wire outdoor connectable'),
    linkText: 'Find net lights',
  },
  {
    id: 'garland', cat: 'entry', name: '9 ft prelit evergreen garland', qty: 2, unit: 'garlands', price: 31,
    specs: ['Frames the front door: up both sides and across the top', 'Two 9 ft pieces ≈ the 21 ft door surround'],
    look: ['Prelit warm-white LED', 'Battery-operated with a built-in timer (no cord at the door)', 'Outdoor-rated, realistic full tips'],
    link: amazon('9 ft prelit garland battery timer outdoor warm white'),
    linkText: 'Find garland',
  },
  {
    id: 'wreath', cat: 'entry', name: '24 inch prelit wreath', qty: 1, unit: 'wreath', price: 30,
    specs: ['Centred on the teal front door'],
    look: ['24 in diameter suits the door', 'Battery-operated with a timer', 'Warm-white LED, outdoor-rated'],
    link: amazon('24 inch prelit wreath battery timer outdoor'),
    linkText: 'Find wreath',
  },
  {
    id: 'candles', cat: 'entry', name: 'Battery-operated window candles', qty: 6, unit: 'candles', price: 25,
    specs: ['Three in the lower front windows, three in the bay window'],
    look: ['Auto timer (e.g. 6 h on / 18 h off) so they run without daily switching', 'Warm-white bulb', 'Stable base for the sill'],
    link: amazon('battery window candles timer set of 6'),
    linkText: 'Find window candles',
  },
  {
    id: 'bows', cat: 'entry', name: 'Outdoor red velvet bows', qty: 5, qtyText: '4–6', unit: 'bows', price: 12,
    specs: ['On the wreath and the top corners of the garland'],
    look: ['Weather-resistant velvet', 'Wired edges so they hold their shape'],
    link: amazon('outdoor red velvet bows weather resistant'),
    linkText: 'Find bows',
  },
  {
    id: 'hooks', cat: 'entry', name: 'Garland hooks + over-door wreath hanger', qty: 1, qtyText: '1 each', unit: '', price: 17,
    specs: ['Hooks hold the garland around the door frame without nails'],
    look: ['Adhesive or clip hooks rated for outdoor use', 'Hanger that fits the door thickness without scratching it'],
    link: amazon('outdoor garland hooks over door wreath hanger'),
    linkText: 'Find hooks and hanger',
  },
  {
    id: 'batteries', cat: 'entry', name: 'Batteries', qty: 1, unit: 'pack', price: 10,
    specs: ['For the candles, wreath and garland'],
    look: ['Match the battery type the candles, wreath and garland use (usually AA)', 'A bulk pack covers the season'],
    link: amazon('AA batteries bulk pack'),
    linkText: 'Find batteries',
  },
  {
    id: 'lanterns', cat: 'entry', name: 'Black solar lanterns', qty: 6, unit: 'lanterns', price: 40,
    specs: ['Three on each side of the front walk'],
    look: ['Black finish to match the fixtures', 'Warm-white light', 'Stake mount', 'Solar needs enough daylight on the walk'],
    link: amazon('black solar pathway lanterns warm white stake set of 6'),
    linkText: 'Find lanterns',
  },
  {
    id: 'cords', cat: 'power', name: '25 ft outdoor green extension cords', qty: 2, unit: 'cords', price: 24,
    specs: ['One to the left beds, one to the right beds, both from the door outlet'],
    look: ['Outdoor-rated (SJTW)', 'Green jacket to hide in the beds', 'Grounded plugs'],
    link: amazon('25 ft outdoor green extension cord SJTW'),
    linkText: 'Find cords',
  },
  {
    id: 'splitters', cat: 'power', name: 'Outdoor 3-way splitters', qty: 2, unit: 'splitters', price: 16,
    specs: ['Feed several nets from each cord'],
    look: ['Outdoor-rated', 'Grounded', 'Weather-resistant covers on the outlets'],
    link: amazon('outdoor 3 way splitter extension cord grounded'),
    linkText: 'Find splitters',
  },
  {
    id: 'timer', cat: 'power', name: 'Outdoor dusk-to-dawn timer', qty: 1, unit: 'timer', price: 15,
    specs: ['Plugs into the front-door GFCI outlet; switches the shrub nets'],
    look: ['Photocell (turns on at dusk)', 'Countdown modes such as 2–8 h', 'Outdoor-rated and grounded'],
    link: amazon('outdoor dusk to dawn timer photocell countdown'),
    linkText: 'Find timer',
  },
  {
    id: 'protectors', cat: 'power', name: 'Weather-resistant plug protectors', qty: 3, unit: 'covers', price: 15,
    specs: ['Cover each cord-to-cord connection'],
    look: ['Clamshell connection covers', 'Keep every connection off the ground'],
    link: amazon('outdoor extension cord connection cover weatherproof'),
    linkText: 'Find plug protectors',
  },
  {
    id: 'zipties', cat: 'power', name: 'UV-resistant zip ties', qty: 1, unit: 'pack', price: 5,
    specs: ['Tidy the cords and secure the nets'],
    look: ['UV-resistant black nylon', 'Mixed lengths'],
    link: amazon('UV resistant black zip ties outdoor'),
    linkText: 'Find zip ties',
  },
];

export const OPTIONAL = [
  { name: 'Pair of prelit porch trees', price: 50 },
  { name: 'Upper-window greenery swag (elevated installation)', price: 15 },
  { name: 'Reindeer (shown in the concept rendering)', price: null },
];

export const LABOR = [400, 700];

// What each model component is, and which items it needs. Keys match the start of the legend names.
export const COMPONENTS = {
  'A1': { about: 'Entrance roof run on Output 1, fed from the controller. About 4–5 ft lit.', items: ['roof-kit', 'mount-hw'] },
  'A2': { about: 'Bay-window roof run on Output 1, linked from A1. About 12–14 ft lit.', items: ['roof-kit', 'mount-hw'] },
  'A3': { about: 'Upper-left eave run on Output 1, reached by the unlit drop at the left corner. About 18–20 ft lit.', items: ['roof-kit', 'mount-hw'] },
  'B': { about: 'Main gable and its returns, on Output 2. About 36–40 ft lit, the largest run.', items: ['roof-kit', 'mount-hw'] },
  'GFCI': { about: 'Existing front-door GFCI outlet, 1 ft up on the side wall right of the door. Powers the roof controller and the seasonal timer. Make sure it has an in-use (bubble) cover.', items: ['timer', 'protectors'] },
  'Controller': { about: 'WLED controller and power adapter, included with the roof kit. Mount it sheltered and reachable above the outlet.', items: ['roof-kit'] },
  'Unlit': { about: 'Unlit Gen 2 cable linking the runs: controller → A1 (2–4 ft), A1 → A2 (2–4 ft), A2 → A3 drop (9–12 ft), controller → B (6–10 ft). 19–30 ft in total.', items: ['ext-cables'] },
  'Shrub cords': { about: 'Two cords from the door outlet to the left and right beds, through splitters, switched by a dusk-to-dawn timer.', items: ['cords', 'splitters', 'timer', 'zipties', 'protectors'] },
  'Shrub net': { about: 'Ten warm-white nets on the street-facing shrubs.', items: ['nets'] },
  'Wreath': { about: 'Prelit wreath on the front door with red velvet bows.', items: ['wreath', 'bows', 'hooks', 'batteries'] },
  'Door garland': { about: 'Prelit evergreen garland around the front door.', items: ['garland', 'hooks', 'batteries'] },
  'Window candles': { about: 'Battery candles in the three lower front windows and the bay window.', items: ['candles', 'batteries'] },
  'Solar lanterns': { about: 'Six black solar lanterns along the front walk, three per side.', items: ['lanterns'] },
};
export const componentInfo = name => Object.entries(COMPONENTS).find(([k]) => name.replace(/\s+/g, ' ').startsWith(k + ' ') || name.startsWith(k))?.[1];

export const money = n => '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const total = (list = ITEMS) => list.reduce((s, i) => s + i.price, 0);
