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

// ---- Shrub net sizing ----
// Shrub sizes in feet, measured off the street photo against the 39 ft house front (about ±15%).
// w = side to side, d = front to back, h = ground to top. x, z place the shrub in the 3D model.
export const SHRUBS = [
  { id: 'tall', name: 'Tall bush left of the bay', bed: 'left', w: 7.3, d: 6.5, h: 9.0, x: -3.5, z: -3.5 },
  { id: 'box1', name: 'Boxwood 1 under the bay', bed: 'left', w: 2.4, d: 2.3, h: 2.5, x: 2.2, z: -4.6 },
  { id: 'box2', name: 'Boxwood 2 under the bay', bed: 'left', w: 2.6, d: 2.4, h: 2.5, x: 4.9, z: -4.6 },
  { id: 'box3', name: 'Boxwood 3 under the bay', bed: 'left', w: 2.3, d: 2.3, h: 2.4, x: 7.6, z: -4.6 },
  { id: 'box4', name: 'Boxwood 4 under the bay', bed: 'left', w: 2.5, d: 2.3, h: 2.5, x: 10.3, z: -4.6 },
  { id: 'r1', name: 'Rounded shrub right of the door', bed: 'right', w: 3.6, d: 3.3, h: 3.0, x: 20.3, z: 3 },
  { id: 'r2', name: 'Rounded shrub, middle', bed: 'right', w: 2.8, d: 2.7, h: 2.7, x: 23.6, z: 3.2 },
  { id: 'r3', name: 'Rounded shrub before the maple', bed: 'right', w: 2.7, d: 2.6, h: 2.5, x: 26.1, z: 3.2 },
  { id: 'r4', name: 'Shrub right of the maple (not in the report)', bed: 'right', w: 3.3, d: 3.0, h: 2.9, x: 34.4, z: 3.2, off: true },
  { id: 'spread', name: 'Large spreading shrub', bed: 'right', w: 4.5, d: 3.8, h: 3.4, x: 37.6, z: 3.4 },
  { id: 'camellia', name: 'Outer corner camellia (pink)', bed: 'right', w: 5.3, d: 4.6, h: 5.9, x: 42, z: 1.5 },
];
// Price of the 9.8 × 6.6 ft net is an estimate (listings vary, about $18–26).
export const NET_SIZES = {
  // a × b in feet, with the bulb grid along a and along b (150 = 10 × 15, ~200 = 12 × 17).
  std: { id: 'std', item: 'nets', name: '4 × 6 ft, 150 LED', short: '4×6', a: 4, b: 6, grid: [10, 15], price: 14.78, watts: [7, 12] },
  big: { id: 'big', item: 'nets-big', name: '9.8 × 6.6 ft, 200 LED', short: '9.8×6.6', a: 6.6, b: 9.8, grid: [12, 17], price: 22, watts: [4, 10] },
};
export const NET_METHOD = {
  target: .95,     // a shrub "fits" when nets cover at least 95% of its street-facing half
  skirt: .1,       // the bottom 10% of the height, by the mulch, doesn't need covering
  overlap: .25,    // ft that neighbouring nets overlap at a seam
  sample: .2,      // ft between coverage check points
  maxNets: 8,
};

/* ---- Draping geometry ----
   A shrub is an ellipsoid with half-widths A (side to side), B (up) and C (front to back), sunk so its visible
   height is h: centre at 0.85·B above the ground (the same shape the 3D model draws).
   Surface point at latitude φ and longitude θ (θ = 0 faces the street):
     x = A·|cos φ|·sin θ,  y = B·sin φ,  z = C·cos φ·cos θ     (φ runs past 90° to reach over the top to the back).
   A net is laid like a real one: its bottom edge on the ground at the front, its threads running up the front
   meridian (arc length t) and round the parallels (arc length s from the front centre line). Near the top the
   parallels get short, so a net's side threads bunch up and lap round the back, which is what happens in a yard.
   Coverage = share of check points on the street-facing half (above the skirt) that lie inside a mesh cell. */
const ASIN_G = Math.asin(-.85);
function cumTable(f, a, b, N = 720) {
  const xs = new Float64Array(N + 1), cs = new Float64Array(N + 1), h = (b - a) / N;
  for (let i = 0; i <= N; i++) { xs[i] = a + i * h; if (i) cs[i] = cs[i - 1] + (f(xs[i - 1]) + f(xs[i])) / 2 * h; }
  const inv = v => {                                         // arc length → parameter
    if (v <= 0) return a; if (v >= cs[N]) return b;
    let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; (cs[m] < v ? lo = m : hi = m); }
    return xs[lo] + (v - cs[lo]) / (cs[hi] - cs[lo] || 1) * h;
  };
  const at = x => { const i = Math.min(N - 1, Math.max(0, Math.floor((x - a) / h))); return cs[i] + (x - xs[i]) / h * (cs[i + 1] - cs[i]); };
  return { inv, at, total: cs[N] };
}
export function shrubGeom(sh) {
  const A = sh.w / 2, C = sh.d / 2, B = sh.h / 1.85, y0 = .85 * B;
  const mer = cumTable(p => Math.hypot(B * Math.cos(p), C * Math.sin(p)), ASIN_G, Math.PI - ASIN_G);
  const par = cumTable(q => Math.hypot(A * Math.cos(q), C * Math.sin(q)), 0, Math.PI);
  const point = (p, q) => [A * Math.abs(Math.cos(p)) * Math.sin(q), y0 + B * Math.sin(p), C * Math.cos(p) * Math.cos(q)];
  const dir = (p, q) => [Math.abs(Math.cos(p)) * Math.sin(q), Math.sin(p), Math.cos(p) * Math.cos(q)];
  // (s, t) on the surface → latitude/longitude; null where the net runs past the ground at the back (tucked under).
  const map = (s, t) => {
    if (t < 0 || t > mer.total) return null;
    const p = mer.inv(t), c = Math.max(Math.abs(Math.cos(p)), 1e-3), q = Math.min(Math.abs(s) / c, par.total);
    return [p, Math.sign(s) * par.inv(q), Math.abs(s) / c > par.total];
  };
  return { A, B, C, y0, mer, par, point, dir, map, tTop: mer.at(Math.PI / 2) };
}
function targets(G, sh) {
  const out = [], step = NET_METHOD.sample, yMin = NET_METHOD.skirt * sh.h;
  const p0 = Math.asin(Math.min(1, (yMin - G.y0) / G.B)), t0 = G.mer.at(p0);
  for (let t = t0 + step / 2; t < G.tTop; t += step) {
    const p = G.mer.inv(t), L = Math.abs(Math.cos(p)) * G.par.at(Math.PI / 2);
    for (let s = -L + step / 2; s < L; s += step) out.push(G.point(p, Math.sign(s) * G.par.inv(Math.abs(s) / Math.abs(Math.cos(p)))));
  }
  return out;
}
// Lay n nets of one size in one arrangement; returns every bulb, the wire grid and the coverage.
function lay(G, T, size, n, across, cols) {
  const [ga, gb] = size.grid, rows = Math.ceil(n / cols), ov = NET_METHOD.overlap;
  const w = across === 'a' ? size.a : size.b, ht = across === 'a' ? size.b : size.a;
  const nu = across === 'a' ? ga : gb, nv = across === 'a' ? gb : ga;
  const nets = [];
  for (let r = 0, left = n; r < rows; r++) {
    const k = Math.min(cols, left); left -= k;
    for (let c = 0; c < k; c++) {
      const sc = (c - (k - 1) / 2) * (w - ov), t0 = r * (ht - ov), grid = [];
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const m = G.map(sc - w / 2 + i * w / (nu - 1), t0 + j * ht / (nv - 1));
        grid.push(m ? { p: G.point(m[0], m[1]), d: G.dir(m[0], m[1]), bunched: m[2] } : null);
      }
      nets.push({ nu, nv, grid });
    }
  }
  // Coverage: a check point is covered if a bulb lies within ~one mesh cell (spatial hash of the bulbs).
  const cell = Math.max(w / (nu - 1), ht / (nv - 1)) * .8, H = new Map(), key = (x, y, z) => `${x},${y},${z}`;
  let bulbs = 0, bunched = 0;
  nets.forEach(nt => nt.grid.forEach(b => {
    if (!b) return; bulbs++; if (b.bunched) bunched++;
    const k = key(...b.p.map(v => Math.floor(v / cell))); (H.get(k) || H.set(k, []).get(k)).push(b.p);
  }));
  const gaps = [];
  T.forEach(pt => {
    const [cx, cy, cz] = pt.map(v => Math.floor(v / cell));
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++)
      for (const q of H.get(key(cx + x, cy + y, cz + z)) || []) if ((q[0] - pt[0]) ** 2 + (q[1] - pt[1]) ** 2 + (q[2] - pt[2]) ** 2 <= cell * cell) return;
    gaps.push(pt);
  });
  const total = nets.length * nu * nv;
  return { n, across, cols, rows, nets, gaps, cov: 1 - gaps.length / T.length, tucked: 1 - bulbs / total, bunched: bunched / total,
    desc: `${cols > 1 ? cols + ' side by side' : 'single column'}${rows > 1 ? `, ${rows} rows` : ''}, ${w} ft across × ${ht} ft up and over` };
}
// Best arrangement of exactly n nets of a size.
export function drape(sh, sizeKey, n) {
  const G = shrubGeom(sh), T = targets(G, sh), size = NET_SIZES[sizeKey];
  let best = null;
  for (const across of ['a', 'b']) for (let cols = 1; cols <= n; cols++) {
    const r = lay(G, T, size, n, across, cols);
    if (!best || r.cov > best.cov + 1e-9 || (Math.abs(r.cov - best.cov) < 1e-9 && r.tucked < best.tucked)) best = r;
  }
  return { ...best, size: sizeKey, area: T.length * NET_METHOD.sample ** 2 };
}
// Fewest nets of a size that reach the coverage target (or the best possible at maxNets).
export function fit(sh, sizeKey, nForce) {
  if (nForce) return drape(sh, sizeKey, nForce);
  let r;
  for (let n = 1; n <= NET_METHOD.maxNets; n++) { r = drape(sh, sizeKey, n); if (r.cov >= NET_METHOD.target) break; }
  return r;
}
export function netCalc(sh, choice = {}) {
  const std = fit(sh, 'std'), big = fit(sh, 'big');
  const cost = r => r.n * NET_SIZES[r.size].price + (r.cov < NET_METHOD.target ? 1e6 : 0);
  const pick = cost(big) < cost(std) ? 'big' : 'std';
  const size = choice.size && choice.size !== 'auto' ? choice.size : pick;
  const n = +choice.n || 0;
  const use = n ? fit(sh, size, n) : (size === 'std' ? std : big);
  return { area: use.area, std, big, pick, size, use };
}
export function netPlan(shrubs = SHRUBS, choice = {}) {
  const rows = shrubs.filter(s => !s.off).map(s => {
    const c = netCalc(s, choice[s.id] || {});
    return { ...s, calc: c, size: c.size, n: c.use.n, cov: c.use.cov, cost: c.use.n * NET_SIZES[c.size].price };
  });
  const qty = k => rows.filter(r => r.size === k).reduce((t, r) => t + r.n, 0);
  return { rows, std: qty('std'), big: qty('big'), cost: rows.reduce((t, r) => t + r.cost, 0) };
}
const ft1 = n => n.toFixed(1).replace(/\.0$/, '');
const PLAN = netPlan();
const pct = v => Math.floor(v * 100) + '%';
const planLines = size => PLAN.rows.filter(r => r.size === size)
  .map(r => `${r.name} (${ft1(r.w)} × ${ft1(r.h)} ft): ${r.n} net${r.n > 1 ? 's' : ''}, covers ${pct(r.cov)}`);
const bedCount = bed => PLAN.rows.filter(r => r.bed === bed).reduce((t, r) => t + r.n, 0);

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
    qty: PLAN.std, unit: 'nets', price: +(PLAN.std * NET_SIZES.std.price).toFixed(2), each: NET_SIZES.std.price,
    specs: [...planLines('std'),
      'Counts come from draping real-size nets over each shrub in the 3D model and checking they cover at least 95% of its street-facing half'],
    look: ['Green wire (disappears into the foliage)', 'Steady warm white (about 2700–3000 K), not flashing', 'Outdoor-rated, end-to-end connectable',
      'Label must allow at least 3 sets end to end'],
    link: amazon('4x6 ft net lights 150 LED warm white green wire outdoor connectable'),
    linkText: 'Find net lights',
  },
  {
    id: 'nets-big', cat: 'nets', name: 'Net lights, 9.8 × 6.6 ft, 200 LED, warm white',
    qty: PLAN.big, unit: 'nets', price: +(PLAN.big * NET_SIZES.big.price).toFixed(2), each: NET_SIZES.big.price,
    specs: [...planLines('big'),
      'For the big shrubs: one large net replaces 2–5 small ones, with fewer seams and fewer plugs',
      `Left bed ${bedCount('left')} nets, right bed ${bedCount('right')} nets`],
    look: ['Same warm white as the 4 × 6 ft nets so the beds match (check the colour temperature)', 'Green wire',
      'Outdoor-rated (IP44 or better); most use a small low-voltage adapter', 'Price is an estimate: listings run about $18–26'],
    link: amazon('9.8 x 6.6 ft net lights 200 LED warm white green wire outdoor'),
    linkText: 'Find large net lights',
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

// Load on the front-door GFCI outlet. Watts are typical figures for this class of product, not measured:
// check the roof kit's adapter label and a net's tag.
export const POWER_LOAD = {
  rows: [
    { name: 'Roof kit controller (A1–A3 + B, 100 ft, 72 LEDs)', typ: 40, max: 100, note: 'max = everything full-brightness white' },
    { name: `Shrub nets, ${PLAN.std} × 4 × 6 ft + ${PLAN.big} × 9.8 × 6.6 ft`, typ: PLAN.std * NET_SIZES.std.watts[0] + PLAN.big * NET_SIZES.big.watts[0],
      max: PLAN.std * NET_SIZES.std.watts[1] + PLAN.big * NET_SIZES.big.watts[1], note: '≈ 4–12 W each' },
    { name: 'Timer, cords, splitters', typ: 1, max: 1 },
    { name: 'Candles, wreath, garland, lanterns', typ: 0, max: 0, note: 'battery or solar' },
  ],
  volts: 120, breakerA: 15, continuous: .8,
  notes: [
    'The shrub nets cost about $2 in electricity for the season (≈ 65 W × 6 h × 5 weeks ≈ 14 kWh).',
    'The likelier trip is the GFCI itself on a wet connection: keep plugs off the ground, in covers, and use an in-use (bubble) cover on the outlet.',
    'The door outlet may share a circuit with the porch light or a room inside: a heater or vacuum on that circuit is what would trip the breaker, not the lights.',
    '16-gauge outdoor cords are rated 13 A and the timer about 15 A, far above 2 A.',
  ],
};

// What each model component is, and which items it needs. Keys match the start of the legend names.
export const COMPONENTS = {
  'A1': { about: 'Entrance roof run on Output 1, fed from the controller. About 4–5 ft lit.', items: ['roof-kit', 'mount-hw'] },
  'A2': { about: 'Bay-window roof run on Output 1, linked from A1. About 12–14 ft lit.', items: ['roof-kit', 'mount-hw'] },
  'A3': { about: 'Upper-left eave run on Output 1, reached by the unlit drop at the left corner. About 18–20 ft lit.', items: ['roof-kit', 'mount-hw'] },
  'B': { about: 'Main gable and its returns, on Output 2. About 36–40 ft lit, the largest run.', items: ['roof-kit', 'mount-hw'] },
  'GFCI': { load: true, about: 'Existing front-door GFCI outlet, 1 ft up on the side wall right of the door. Powers the roof controller and the seasonal timer. Total load is only about 1–2 A of a 15 A circuit (see the table below). Make sure it has an in-use (bubble) cover.', items: ['timer', 'protectors'] },
  'Controller': { about: 'WLED controller and power adapter, included with the roof kit. Mount it sheltered and reachable above the outlet.', items: ['roof-kit'] },
  'Unlit': { about: 'Unlit Gen 2 cable linking the runs: controller → A1 (2–4 ft), A1 → A2 (2–4 ft), A2 → A3 drop (9–12 ft), controller → B (6–10 ft). 19–30 ft in total.', items: ['ext-cables'] },
  'Shrub cords': { about: 'Two cords from the door outlet to the left and right beds, through splitters, switched by a dusk-to-dawn timer.', items: ['cords', 'splitters', 'timer', 'zipties', 'protectors'] },
  'Shrub net': { about: `Warm-white nets on the street-facing shrubs, sized shrub by shrub: ${PLAN.std} of the 4 × 6 ft size on the small shrubs and ${PLAN.big} of the 9.8 × 6.6 ft size on the biggest ones. Each shrub has its own entry in the 3D model showing its nets draped at real size. The shopping list has a calculator to redo the count from your own measurements.`, items: ['nets', 'nets-big'] },
  'Wreath': { about: 'Prelit wreath on the front door with red velvet bows.', items: ['wreath', 'bows', 'hooks', 'batteries'] },
  'Door garland': { about: 'Prelit evergreen garland around the front door.', items: ['garland', 'hooks', 'batteries'] },
  'Window candles': { about: 'Battery candles in the three lower front windows and the bay window.', items: ['candles', 'batteries'] },
  'Solar lanterns': { about: 'Six black solar lanterns along the front walk, three per side.', items: ['lanterns'] },
};
export const componentInfo = name => Object.entries(COMPONENTS).find(([k]) => name.replace(/\s+/g, ' ').startsWith(k + ' ') || name.startsWith(k))?.[1];

export const loadTotals = (L = POWER_LOAD) => {
  const typ = L.rows.reduce((s, r) => s + r.typ, 0), max = L.rows.reduce((s, r) => s + r.max, 0);
  const limit = L.volts * L.breakerA * L.continuous;
  return { typ, max, typA: typ / L.volts, maxA: max / L.volts, limit, limitA: limit / L.volts, pctTyp: typ / limit, pctMax: max / limit };
};
export const money = n => '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const total = (list = ITEMS) => list.reduce((s, i) => s + i.price, 0);

// Amazon listings found for each item (Dec 2026). "pick" is the recommended listing; "alts" are good alternatives.
// Listings change: check model number, colour, pack size and price on the page before buying.
export const BUY = {
  'roof-kit': {
    pick: { title: 'ASAHOM Permanent Outdoor Lights Pro S108B, 100 ft, 72 RGBCW LEDs, WLED integrated, Black', url: 'https://www.amazon.com/ASAHOM-S108B-Integration-Combination-Waterproof/dp/B0FKSTS3JK',
            why: 'The selected kit: black, 100 ft, 72 LEDs at 70 lm each (5,040 lm), WLED integrated, IP67.' },
    alts: [{ title: 'ASAHOM S1080 Pro Gen2 100 ft track-mount kit, Black (optional, for a cleaner install)', url: 'https://us.amazon.com/ASAHOM-Track-Mount-Flame-Retardant-UV-Resistant-Permanent/dp/B0HHX8ZPKY' }],
  },
  'mount-hw': {
    pick: { title: 'Outdoor light clips with screws, black, 100 pack', url: 'https://us.amazon.com/Outdoor-Anti-Rust-Press-Lock-Backyard-Management/dp/B0H79C1DJR',
            why: 'Black screw-down clips for tidying the unlit cable runs. Your installer may prefer to source hardware locally.' },
    alts: [{ title: 'Self-adhesive cable clips with screws, 40 pack (R-shaped, wires up to 7 mm)', url: 'https://us.amazon.com/Adhesive-R-shaped-securely-surface-indoors/dp/B0HHQZQYHT' }],
  },
  'ext-cables': {
    pick: { title: 'ASAHOM S1080 Pro Gen2 / S2080 / S1090 extension cords, 12 ft + 2 × 6 ft, Black', url: 'https://www.amazon.com/ASAHOM-Extension-Permanent-Outdoor-Distance/dp/B0HHNHQGSC',
            why: 'Exactly the 12 ft + two 6 ft set the report allows for, in black, with signal amplifiers. Buy only if the installer confirms.' },
    alts: [{ title: 'HIQCVOU 10 ft extension for ASAHOM S108B / S107B, Black (third party)', url: 'https://www.amazon.com/HIQCVOU-Extension-Permanent-Waterproof-Compatible/dp/B0G2SKYSXK' }],
  },
  'nets': {
    pick: { title: 'Philips 150 LED warm white faceted mini net lights, green wire, 6 × 4 ft', url: 'https://www.amazon.com/PHILIPS-Warm-White-Faceted-Lights/dp/B086VSRXZG',
            why: 'Matches the spec: 150 warm-white (2700 K) LEDs on green wire, UL listed for outdoor use, end-to-end connectable. Buy one per small shrub.' },
    alts: [{ title: 'Northlight LED wide-angle net lights, 4 × 6 ft, warm white, green wire', url: 'https://www.amazon.com/Warm-White-Angle-Christmas-Lights/dp/B073V6JDL3' },
           { title: 'LAMPHOME 150 LED net lights, 6 × 4 ft, warm white, connectable', url: 'https://www.amazon.com/LAMPHOME-Christmas-Outdoor-Decorations-Connectable/dp/B09XK83GDT' }],
  },
  'nets-big': {
    pick: { title: 'Dazzle Bright 200 LED net lights, 9.8 × 6.6 ft, green wire, connectable, warm white', url: 'https://www.amazon.com/Dazzle-Bright-Christmas-Connectable-Decorations/dp/B0B977C6WK',
            why: 'The large size on green wire in warm white, connectable. One covers the camellia; two cover the tall bush.' },
    alts: [{ title: 'JMEXSUSS 200 LED net lights, 9.8 × 6.6 ft, warm white, plug-in, IP44', url: 'https://www.amazon.com/JMEXSUSS-Lights-Outdoor-Waterproof-Bushes/dp/B08ZJBTSV3' },
           { title: 'YuuSsea warm white LED net light, green PVC wire, 9.8 × 6.6 ft', url: 'https://www.amazon.com/YuuSsea-9-8x6-6-Outdoor-Efficient-Christmas/dp/B0FRRBYVWP' },
           { title: '2-pack green wire net lights, 9.8 × 6.6 ft, 200 LED, warm white, with remote', url: 'https://www.amazon.com/Outdoor-Christmas-Twinkle-Festivals-Backdrops/dp/B09HMRJ6SJ' }],
  },
  'garland': {
    pick: { title: '2-pack 9 ft prelit Christmas garland, battery operated with timer', url: 'https://www.amazon.com/Christmas-Garland-Outdoor-Operated-Fireplace/dp/B0HMK5CZ9T',
            why: 'Two 9 ft garlands in one pack (18 ft) for the door surround; battery and timer, so no cord at the door.' },
    alts: [{ title: '9 ft prelit spruce garland, 50 warm LEDs, default timer mode', url: 'https://www.amazon.com/Christmas-Garland-Battery-Operated-Fireplace/dp/B0H883RKNJ' },
           { title: 'ANOTHERME 9 ft prelit garland, battery operated with timer', url: 'https://www.amazon.com/ANOTHERME-Christmas-Garland-Decoration-Artificial/dp/B07J4DBH6P' }],
  },
  'wreath': {
    pick: { title: 'Flexible Flyer 24 in battery prelit evergreen wreath with red bow and timer', url: 'https://www.amazon.com/Flexible-Flyer-Pre-lit-Christmas-Evergreen/dp/B09K62TDYH',
            why: '24 in, outdoor-rated, 6 h on / 18 h off timer, comes with a red ribbon bow and 3 AA batteries.' },
    alts: [{ title: '24 in prelit wreath, 50 LED lights with timer, battery operated', url: 'https://www.amazon.com/Artificial-Pre-Lit-Christmas-Operated-Decoration/dp/B0DHQVMX2W' }],
  },
  'candles': {
    pick: { title: '6-pack battery window candles with timer, nickel base, warm white', url: 'https://www.amazon.com/Battery-Operated-Candles-Waterproof-Christmas/dp/B0H6FVDZG9',
            why: 'Six candles, 6 h on / 18 h off timer, suction cups for the sill.' },
    alts: [{ title: 'ElectricWise 6-pack window candles, remote timer 2/4/6/8 h, batteries included', url: 'https://us.amazon.com/Operated-Dimmable-Flickering-Included-Batteries/dp/B0HGLNSGXN' }],
  },
  'bows': {
    pick: { title: '8 in outdoor red velvet Christmas bow, UV protected', url: 'https://www.amazon.com/clp/B0FGWY76LH',
            why: 'Made for outdoor use and UV-coated so the red holds its colour. Buy 4–6.' },
    alts: [{ title: '8 in red velvet bow with gold trim, weather resistant', url: 'https://www.amazon.com/Christmas-Weather-Resistant-Holiday-Perfect-Garlands/dp/B0FL2HHXFP' },
           { title: 'Holiday Trims red velvet bow, 14 in, indoor/outdoor', url: 'https://www.amazon.com/Holiday-Trims-Velvet-Indoor-Outdoor/dp/B00US85WKM' }],
  },
  'hooks': {
    pick: { title: '15 in steel over-the-door wreath hanger, 20 lb', url: 'https://www.amazon.com/Christmas-Decorations-Outdoor-Halloween-Material/dp/B0DG5KZC9C',
            why: 'Holds the wreath without nails; check it suits the door thickness.' },
    alts: [{ title: 'Command outdoor garland hooks (search)', url: amazon('Command outdoor garland hooks door frame') }],
  },
  'batteries': {
    pick: { title: 'Amazon Basics 48-pack AA alkaline batteries', url: 'https://www.amazon.com/AmazonBasics-Performance-Alkaline-Batteries-Count/dp/B00MNV8E0C',
            why: 'The garland, wreath and candles take AA; 48 covers the season with spares.' },
    alts: [],
  },
  'lanterns': {
    pick: { title: 'Alpine Corporation 19 in solar lanterns, stake or hang, Black, set of 6', url: 'https://www.amazon.com/clp/B0916FTY8N',
            why: 'Traditional black lantern look from the concept rendering, six in one set.' },
    alts: [{ title: 'Beautyard 6-pack flickering solar candle lanterns with stakes, Black', url: 'https://www.amazon.com/Beautyard-Flickering-Decorative-Lighting-Accessories/dp/B08R3KPCQC' },
           { title: 'Westinghouse 6-pack black solar path lights, 3000 K warm white', url: 'https://www.amazon.com/Outdoor-Lights-Lumens-Weather-Resistant/dp/B0H368VLLG' }],
  },
  'cords': {
    pick: { title: 'Cablectric 25 ft outdoor extension cord, 16/3 SJTW, green, grounded', url: 'https://www.amazon.com/Cablectric-Foot-Outdoor-Extension-Cord/dp/B08PVZVBJS',
            why: 'Outdoor SJTW jacket in green to hide in the beds. Buy 2.' },
    alts: [{ title: 'PlugSaf 25 ft green outdoor cord with multiple outlets, 2 pack (could replace cords + splitters)', url: 'https://www.amazon.com/Green-Outdoor-Extension-Multiple-Outlets/dp/B0GRV48ZVV' }],
  },
  'splitters': {
    pick: { title: 'QITIM outdoor 3-outlet splitter with safety covers, green, ETL listed, 2 pack', url: 'https://www.amazon.com/QITIM-Splitter-Weatherproof-3-Outlet-Extender/dp/B095HF9BSJ',
            why: 'Two splitters in one pack, covered outlets, green to match the cords.' },
    alts: [{ title: 'Cable Matters 2-pack 3-outlet weather-resistant splitter, UL listed', url: 'https://www.amazon.com/Cable-Matters-3-Outlet-Weather-Resistant/dp/B01M1F42US' }],
  },
  'timer': {
    pick: { title: 'Black+Decker outdoor timer, 3 grounded outlets, photocell + 2/4/6/8 h countdown', url: 'https://www.amazon.com/Black-Decker-Outdoor-Grounded-Outlets/dp/B094PKCPH7',
            why: 'Dusk-to-dawn or a set number of hours after dark; three outlets.' },
    alts: [{ title: 'GE outdoor light timer, 3 grounded outlets, photocell with countdown', url: 'https://www.amazon.com/clp/B0BMB778V2' },
           { title: 'BESTTEN outdoor timer with photocell and remote, 2 outlets', url: 'https://www.amazon.com/clp/B0936VXPY1' }],
  },
  'protectors': {
    pick: { title: 'Flemoon outdoor extension cord safety cover with waterproof seal, 3 pack', url: 'https://www.amazon.com/Waterproof-Weatherproof-Electrical-Connection-Decoration/dp/B08CMQHYLL',
            why: 'Three clamshell covers, one per connection, as the plan calls for.' },
    alts: [{ title: 'CordSafe outdoor plug connection protector', url: 'https://www.amazon.com/CordSafe-Extension-Safety-Water-Resistant-Management/dp/B078HFXCRK' }],
  },
  'zipties': {
    pick: { title: 'LOCKLOCK black zip ties, UV resistant, assorted 4–12 in, 200 pack', url: 'https://www.amazon.com/Assorted-12-inch-Resistant-LOCKLOCK/dp/B0CSXGZXM8',
            why: 'UV-stabilised nylon 66, black, a mix of lengths.' },
    alts: [],
  },
};
ITEMS.forEach(i => {
  const b = BUY[i.id];
  if (!b) return;
  i.buy = b;
  i.link = b.pick.url; i.linkText = 'View on Amazon';
  i.searchLink = amazon(i.name);
});
