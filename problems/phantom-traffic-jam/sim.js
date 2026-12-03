// ⟨Кільце 230 м і 22 машини, як в експерименті Сугіями 2008 року. 15 хвилин їдуть звичайні водії, потім машина 0 стає спокійною.|A 230 m ring with 22 cars, as in Sugiyama's 2008 experiment. Ordinary drivers for 15 minutes, then car 0 turns calm.⟩
const RING = 230, CARS = 22, CAR = 4, DT = 0.1;   // ⟨метри, секунди|metres, seconds⟩

// ⟨звичайний водій (модель IDM): прискорення, м/с²; бажаний проміжок 1,5 м + 0,56 с ходу|an ordinary driver (the IDM model): acceleration, m/s²; it wants a gap of 1.5 m + 0.56 s of travel⟩
function human(v, vAhead, gap) {
  const want = 1.5 + Math.max(0, 0.56 * v + v * (v - vAhead) / 3.1);
  return 1.2 * (1 - (v / 13.9) ** 4 - (want / Math.max(gap, 0.1)) ** 2);
}
// ⟨спокійний водій: тримає крейсерську швидкість і заздалегідь м'яко скидає її, коли наздоганяє|a calm driver: holds a cruising speed and eases off early and gently when catching up⟩
function calm(v, vAhead, gap, cruise) {
  const c = Math.min(vAhead - v, 0), x1 = 4.5 + c * c / 3, x2 = 5.25 + c * c / 2, x3 = 6 + c * c;
  const w = Math.min(Math.max(vAhead, 0), cruise);
  const aim = gap <= x1 ? 0 : gap <= x2 ? w * (gap - x1) / (x2 - x1) : gap <= x3 ? w + (cruise - w) * (gap - x2) / (x3 - x2) : cruise;
  return Math.max(-3, Math.min(1.2, 0.6 * (aim - v)));
}
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

function run() {
  let x = Array.from({ length: CARS }, (_, i) => i * RING / CARS + Math.random() * 0.6 - 0.3);
  let v = Array(CARS).fill(8.13);                  // ⟨усі рушають рівно, 29 км/год|everyone starts evenly at 29 km/h⟩
  const seen = [[x, v], [x, v]];                   // ⟨водії реагують на те, що було 0,2 с тому|drivers react to what was 0.2 s ago⟩
  const lastMin = Array(600).fill(8.13);           // ⟨швидкість машини 0 за останню хвилину|car 0's speed over the last minute⟩
  const rep = { before: [0, 0, 0], after: [0, 0, 0] };
  for (let step = 0; step < 30 * 600; step++) {    // ⟨30 хвилин по 0,1 с|30 minutes in 0.1 s steps⟩
    seen.push([x, v]);
    const [xo, vo] = seen.shift();
    const acc = x.map((_, i) => {
      const j = (i + 1) % CARS;
      if (i === 0 && step >= 15 * 600) {
        const cruise = lastMin.reduce((s, q) => s + q, 0) / 600 + 0.3;   // ⟨середнє за хвилину + 1 км/год|the last minute's average + 1 km/h⟩
        return calm(v[0], v[1], (x[1] - x[0] + RING) % RING - CAR, cruise);
      }
      return human(vo[i], vo[j], (xo[j] - xo[i] + RING) % RING - CAR) + 0.2 * gauss();
    });
    const nv = v.map((q, i) => Math.max(0, q + acc[i] * DT));
    const prev = v;
    x = x.map((q, i) => (q + (v[i] + nv[i]) / 2 * DT) % RING);
    v = nv;
    lastMin.shift(); lastMin.push(v[0]);
    const minute = Math.floor(step / 600);
    if ([12, 13, 14, 27, 28, 29].includes(minute)) {   // ⟨міряємо 3 хвилини перед перемиканням і 3 останні|measure 3 minutes before the switch and the last 3⟩
      const r = rep[minute > 15 ? 'after' : 'before'];
      r[0] += v.reduce((s, q) => s + q, 0) / CARS; r[1]++;
      r[2] += v.filter((q, i) => q < 0.3 && prev[i] >= 0.3).length;
    }
  }
  return ['before', 'after'].map(k => [rep[k][0] / rep[k][1] * 3.6, rep[k][2] / CARS / 3]);
}

for (let n = 1; n <= 3; n++) {
  const [b, a] = run();
  console.log(`⟨Запуск|Run⟩ ${n}: ⟨усі звичайні|all ordinary⟩ ${b[0].toFixed(1)} ⟨км/год|km/h⟩, ${b[1].toFixed(1)} ⟨зупинки на машину за хвилину|stops per car a minute⟩; ` +
    `⟨один спокійний|one calm⟩ ${a[0].toFixed(1)} ⟨км/год|km/h⟩, ${a[1].toFixed(1)} ⟨зупинки|stops⟩`);
}
