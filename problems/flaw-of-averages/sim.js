// ⟨5 команд працюють паралельно. Кожна закінчує в будь-який момент між 6 і 14 тижнями, у середньому за 10.|5 teams work in parallel. Each finishes at any moment between 6 and 14 weeks, 10 on average.⟩
// ⟨Запуск — коли закінчила остання. План, складений із середніх, обіцяє 10 тижнів.|The launch is when the last one finishes. A plan built from averages promises 10 weeks.⟩
const N = 100000, TEAMS = 5, PLAN = 10;
let onTime = 0, sum = 0;
for (let i = 0; i < N; i++) {
  let launch = 0;
  for (let t = 0; t < TEAMS; t++) launch = Math.max(launch, 6 + 8 * Math.random());  // ⟨чекаємо найповільнішу|wait for the slowest⟩
  if (launch <= PLAN) onTime++;
  sum += launch;
}
console.log('⟨Запустилися вчасно|Launched on time⟩:', (100 * onTime / N).toFixed(1) + '%', '⟨точно|exact⟩ 1/32 = 3.1%');
console.log('⟨Середній запуск, тижнів|Average launch, weeks⟩:', (sum / N).toFixed(2), '⟨за планом|planned⟩', PLAN);
