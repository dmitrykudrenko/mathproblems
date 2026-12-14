// ⟨12 менеджерів зі справжніми конверсіями від 15 до 35 %. Результат тижня = справжня конверсія + шум ±6 в. п.|12 reps with true conversions from 15 to 35%. A week's result = the true conversion + noise of ±6 points.⟩
// ⟨Порівнюємо сумарну квадратичну помилку: результат «як є» проти підтягнутого до середнього (Джеймс–Стейн).|We compare the total squared error: the result “as is” versus the result pulled toward the average (James–Stein).⟩
const T = [27, 19, 33, 23, 15, 29, 25, 21, 35, 17, 31, 25], NOISE = 6, N = 100000, p = T.length;
const gauss = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); };
let own = 0, pulled = 0, wins = 0;
for (let w = 0; w < N; w++) {
  const x = T.map(t => t + NOISE * gauss());
  const m = x.reduce((a, b) => a + b) / p;
  const S = x.reduce((s, v) => s + (v - m) ** 2, 0);
  const B = Math.min(1, (p - 3) * NOISE * NOISE / S);  // ⟨яку частку шляху до середнього пройти|share of the way to the average⟩
  let a = 0, c = 0;
  for (let i = 0; i < p; i++) { a += (x[i] - T[i]) ** 2; c += (m + (1 - B) * (x[i] - m) - T[i]) ** 2; }
  own += a; pulled += c; if (c < a) wins++;
}
console.log('⟨Помилка підтягнутого, «як є» = 100|Pulled error, “as is” = 100⟩:', (100 * pulled / own).toFixed(1));
console.log('⟨Частка тижнів, коли підтягнутий точніший|Share of weeks pulled is closer⟩:', (100 * wins / N).toFixed(1) + '%');
