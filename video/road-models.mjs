// The road models of blog/road-paradoxes, ported from the page's own script so the long video moves by the same
// rules as the widgets the viewer will find in the article. Pure functions of time: each model is simulated once
// on first use and then read back by time, so draw() stays a plain function of t.
//   lanes:   two lanes of alternating 300 m jam (10 km/h) and freer flow (50 km/h), the pattern creeping back at 15 km/h
//   column:  40 cars, intelligent driver model, 0.35 s reaction; the leader brakes 29 → 22 km/h for 2 s
//   ring:    22 cars on a 230 m ring, 0.2 s reaction and a little wobble on the pedal (Sugiyama et al. 2008)
//   wave:    eight lights on a 2.8 km street, 70 s cycle, 35 s green, a green wave at 50 km/h
// node road-models.mjs prints the numbers the narration uses.

// the intelligent driver model as on the phantom-jam page: 1.5 m + 0.56 s of travel, 50 km/h at most
export const human = (v, va, g) => 1.2 * (1 - (v / 13.9) ** 4 - ((1.5 + Math.max(0, 0.56 * v + v * (v - va) / 3.1)) / Math.max(g, 0.1)) ** 2);

// colour by speed (m/s): red standing, amber at 15 km/h, green from 30 km/h (the page's speedCol)
const STOP = [229, 72, 77], AMB = [233, 163, 0], GO = [46, 158, 107];
export function speedCol(v) {
  const k = v * 3.6, [p, q, f] = k < 15 ? [STOP, AMB, k / 15] : [AMB, GO, Math.min(1, (k - 15) / 15)];
  return `rgb(${p.map((c, i) => Math.round(c + (q[i] - c) * f)).join(',')})`;
}

// ---------- 1. lanes: one car's path through the moving pattern, X(T) in metres, sampled every 0.05 s
export const LANES = { L: 300, VJ: 10 / 3.6, VF: 50 / 3.6, BACK: 15 / 3.6, DT: .05, TMAX: 1200 };
let lanePath = null;
export function lanes() {
  if (lanePath) return lanePath;
  const { L, VJ, VF, BACK, DT, TMAX } = LANES, n = Math.round(TMAX / DT);
  const X = new Float64Array(n + 1), jam = new Uint8Array(n + 1);
  let x = 0;
  for (let k = 0; k <= n; k++) {
    const T = k * DT, ph = (((x + BACK * T) % (2 * L)) + 2 * L) % (2 * L);
    jam[k] = ph < L ? 1 : 0; X[k] = x;
    x += (jam[k] ? VJ : VF) * DT;
  }
  // cumulative share of time spent in a jam (= the next lane, half a period ahead, is faster)
  const share = new Float64Array(n + 1); let s = 0;
  for (let k = 0; k <= n; k++) { s += jam[k]; share[k] = s / (k + 1); }
  lanePath = { X, jam, share, at: T => { const k = Math.max(0, Math.min(n, Math.round(T / DT))); return k; } };
  return lanePath;
}
// is a point of lane `lane` (0 yours, 1 the next one, shifted by half a period) in a jam at time T?
export const laneJam = (x, T, lane) => { const { L, BACK } = LANES, ph = (((x + BACK * T + lane * L) % (2 * L)) + 2 * L) % (2 * L); return ph < L; };

// ---------- 2. the column of 40: modes 'human' (like everyone), 'harder', 'calm' (bigger gap, gentler)
const COL = { N: 40, YOU: 4, DT: .05, CAR: 4, V0: 29 / 3.6, LAG: 7, TEND: 60 };
const colCache = {};
export function column(mode = 'human') {
  if (colCache[mode]) return colCache[mode];
  const { N, YOU, DT, CAR, V0, LAG, TEND } = COL;
  const G = (1.5 + .56 * V0) / Math.sqrt(1 - (V0 / 13.9) ** 4);
  let x = [0];
  for (let i = 1; i < N; i++) x.push(x[i - 1] - (G + CAR) - (i === YOU && mode !== 'human' && mode !== 'harder' ? 15 : 0));
  let v = Array(N).fill(V0), t = 0, pv = null;
  const hist = [], buf = [], minv = Array(N).fill(V0), frames = [];
  for (let k = 0; k < LAG; k++) hist.push([x.slice(), v.slice()]);
  while (t < TEND) {
    frames.push({ x: x.slice(), v: v.slice(), minv: minv.slice() });
    hist.push([x.slice(), v.slice()]); const [xo, vo] = hist.shift();
    const prevV = pv; pv = vo;
    const a = v.map((q, i) => {
      if (i === 0) return t > 3 && t < 5 ? -1 : (t >= 5 && q < V0 ? 1 : 0);
      const h = human(vo[i], vo[i - 1], xo[i - 1] - xo[i] - CAR);
      if (i === YOU && mode === 'harder') { const al = prevV ? (vo[i - 1] - prevV[i - 1]) / DT : 0; return al < -.05 ? Math.min(h, 1.5 * al) : h; }
      if (i === YOU && mode === 'calm') {
        buf.push(v[i - 1]); if (buf.length > 10 / DT) buf.shift();
        const aim = buf.reduce((p, z) => p + z, 0) / buf.length, g = x[i - 1] - x[i] - CAR;
        let acc = .5 * (aim - q);
        if (g < 4 + .56 * q) acc = Math.min(acc, human(q, v[i - 1], g));
        return Math.max(-3, Math.min(1, acc));
      }
      return h;
    });
    const nv = v.map((q, i) => Math.max(0, q + Math.max(a[i], -9) * DT));
    x = x.map((q, i) => q + (v[i] + nv[i]) / 2 * DT); v = nv; t += DT;
    nv.forEach((q, i) => { if (q < minv[i]) minv[i] = q; });
  }
  colCache[mode] = { ...COL, frames, at: T => frames[Math.max(0, Math.min(frames.length - 1, Math.round(T / DT)))] };
  return colCache[mode];
}

// ---------- 3. the ring of 22 ordinary drivers (the jam forms by itself; the calm driver stays on the puzzle page)
const RING = { R: 230, CAR: 4, DT: .1, LAG: 2, N: 22, TMAX: 900 };
function rnd(seed) {
  let s = (seed >>> 0) || 1, spare = null;
  const u = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  return { u, g() { if (spare !== null) { const r = spare; spare = null; return r; } let a, b, r; do { a = 2 * u() - 1; b = 2 * u() - 1; r = a * a + b * b; } while (!r || r >= 1); const f = Math.sqrt(-2 * Math.log(r) / r); spare = b * f; return a * f; } };
}
let ringRun = null;
export function ring() {
  if (ringRun) return ringRun;
  const { R: RL, CAR, DT, LAG, N, TMAX } = RING, Rn = rnd(7);
  const veq = gap => { let lo = 0, hi = 13.9; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (human(m, m, gap) > 0) lo = m; else hi = m; } return lo; };
  const v0 = veq(RL / N - CAR);
  const x = new Float64Array(N), v = new Float64Array(N).fill(v0), a = new Float64Array(N);
  for (let i = 0; i < N; i++) x[i] = i * RL / N + Rn.u() * .6 - .3;
  const hx = [], hv = [], frames = [];
  for (let k = 0; k < LAG; k++) { hx.push(x.slice()); hv.push(v.slice()); }
  for (let t = 0; t < TMAX; t += DT) {
    frames.push({ x: x.slice(), v: v.slice() });
    hx.push(x.slice()); hv.push(v.slice());
    const xo = hx.shift(), vo = hv.shift();
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; a[i] = human(vo[i], vo[j], ((xo[j] - xo[i]) % RL + RL) % RL - CAR) + .2 * Rn.g(); }
    for (let i = 0; i < N; i++) { const nv = Math.max(0, v[i] + Math.max(a[i], -9) * DT); x[i] = (x[i] + (v[i] + nv) / 2 * DT) % RL; v[i] = nv; }
  }
  ringRun = { ...RING, v0, frames, at: T => frames[Math.max(0, Math.min(frames.length - 1, Math.round(T / DT)))] };
  return ringRun;
}

// ---------- 4. the green wave
export const WAVE = { X: [0, 350, 800, 1150, 1600, 2000, 2450, 2800], CYC: 70, GR: 35, VD: 50 / 3.6 };
const off = WAVE.X.map(x => x / WAVE.VD);
export const green = (i, t) => (((t - off[i]) % WAVE.CYC) + WAVE.CYC) % WAVE.CYC < WAVE.GR;
const driveCache = {};
export function drive(VK) {
  if (driveCache[VK]) return driveCache[VK];
  const { X } = WAVE, END = X[X.length - 1], ACC = 2, DEC = 3, DT = .05, V = VK / 3.6, path = [[0, 0]];
  let x = 0, v = 0, t = 0, stops = 0;
  while (x < END - .01 && t < 900) {
    const i = X.findIndex(s => s > x + .01), d = X[i] - x, need = v * v / (2 * DEC);
    const a = !green(i, t) && d <= need + v * DT * 2 + .5 ? (d < .5 ? -v / DT : -Math.min(9, v * v / (2 * Math.max(d, .01)))) : (v < V ? ACC : 0);
    const nv = Math.max(0, Math.min(V, v + a * DT));
    if (nv === 0 && v > 0) stops++;
    x += (v + nv) / 2 * DT; v = nv; t += DT;
    if (Math.round(t / DT) % 4 === 0) path.push([t, x]);
  }
  path.push([t, Math.min(x, END)]);
  return (driveCache[VK] = { t, stops, path });
}

// ---------- 5. amber: where you can still stop, and where you can still get through
export const AMBER = 1 + (50 / 3.6) / 6;                       // 3.3 s, the timing for 50 km/h
export const stopDist = kmh => { const v = kmh / 3.6; return v * 1 + v * v / (2 * 3); };
export const goDist = kmh => kmh / 3.6 * AMBER;

if (import.meta.url === `file://${process.argv[1]}`) {
  const L = lanes(), k = L.at(600);
  console.log(`lanes: in a jam ${(L.share[k] * 100).toFixed(1)}% of 600 s; mean speed ${(L.X[k] / 600 * 3.6).toFixed(1)} km/h`);
  for (const m of ['human', 'harder', 'calm']) {
    const c = column(m), f = c.frames[c.frames.length - 1].minv.map(q => q * 3.6);
    console.log(`column ${m}: lowest speed of car 1 ${f[0].toFixed(1)}, car 10 ${f[9].toFixed(1)}, car 20 ${f[19].toFixed(1)}, car 30 ${f[29].toFixed(1)}, last ${f[39].toFixed(1)} km/h; stopped ${f.filter(q => q < 1).length}`);
  }
  const r = ring();
  for (const T of [0, 60, 120, 180, 300, 600]) { const f = r.at(T); const m = f.v.reduce((p, q) => p + q, 0) / f.v.length * 3.6; console.log(`ring t=${T}s mean ${m.toFixed(1)} km/h, standing ${f.v.filter(q => q < .5).length}, min ${(Math.min(...f.v) * 3.6).toFixed(1)}`); }
  for (const s of [40, 50, 70, 90]) { const d = drive(s); console.log(`wave ${s} km/h: ${d.t.toFixed(1)} s, ${d.stops} stops`); }
  for (const s of [50, 60, 70]) console.log(`amber at ${s}: stop needs ${stopDist(s).toFixed(1)} m, get through from ${goDist(s).toFixed(1)} m`);
}
