// ⟨16 мурах на колі 100 см, 1 см/с, випадкові місця і напрямки; зустрілися — обидві розвернулися. Чи червона на старті через 100 с?|16 ants on a 100 cm circle, 1 cm/s, random spots and directions; when two meet, both turn. Is the red one home after 100 s?⟩
// ⟨Жодних привидів: рухаємо мурах від зіткнення до зіткнення.|No ghosts: we move the ants from one collision to the next.⟩
const C = 100, N = 16, T = 100, RUNS = 100000;
let home = 0, turns = 0;
for (let r = 0; r < RUNS; r++) {
  const p = Array.from({ length: N }, () => Math.random() * C).sort((a, b) => a - b);   // ⟨мураха i+1 — наступна за годинниковою|ant i+1 is the next one clockwise⟩
  const d = p.map(() => (Math.random() < 0.5 ? 1 : -1));                               // ⟨+1 за годинниковою, −1 проти|+1 clockwise, −1 counterclockwise⟩
  const red = Math.floor(Math.random() * N), start = p[red];
  let t = 0, path = 0;                                                                  // ⟨path: скільки см червона пройшла з урахуванням напрямку|path: how far the red ant went, with sign⟩
  for (;;) {
    // ⟨найближче зіткнення: мураха за годинниковою наздоганяє зустрічну попереду через половину проміжку|the next collision: a clockwise ant meets the oncoming one ahead after half the gap⟩
    let dt = Infinity, k = -1;
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      if (d[i] === 1 && d[j] === -1) { const g = (((p[j] - p[i]) % C) + C) % C / 2; if (g < dt) { dt = g; k = i; } }
    }
    dt = Math.min(dt, T - t);
    path += d[red] * dt;
    for (let i = 0; i < N; i++) p[i] = (((p[i] + d[i] * dt) % C) + C) % C;
    t += dt;
    if (t >= T - 1e-12) break;
    const j = (k + 1) % N;
    d[k] = -d[k]; d[j] = -d[j];                                                         // ⟨обидві розвертаються|both turn around⟩
    if (k === red || j === red) turns++;
  }
  const off = path - Math.round(path / C) * C;                                          // ⟨відхилення від старту по колу|distance from the start along the circle⟩
  if (Math.abs(off) < 1e-6) home++;
}
console.log(`⟨Червона на старті|Red ant home⟩: ${(100 * home / RUNS).toFixed(2)}% (⟨теорія|theory⟩ 1609/8192 = ${(100 * 1609 / 8192).toFixed(2)}%, ⟨навмання|at random⟩ 1/16 = 6.25%)`);
console.log(`⟨Розворотів червоної в середньому|Red ant turnarounds on average⟩: ${(turns / RUNS).toFixed(2)} (⟨теорія|theory⟩ 15)`);
