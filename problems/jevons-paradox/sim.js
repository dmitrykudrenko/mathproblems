// ⟨50 000 майстерень. Кожна має випадкову межу: двигун їй вигідний, якщо бере не більше тонн вугілля на рік, ніж ця межа.|50,000 workshops. Each has a random limit: an engine pays off if it takes no more tonnes of coal a year than that.⟩
// ⟨Коли двигун бере вдвічі менше, охочих стає у 2 ** EPS разів більше.|When the engine takes half as much, the takers grow by a factor of 2 ** EPS.⟩
const N = 50000;
for (const EPS of [0.5, 1, 1.5]) {
  const limits = Array.from({ length: N }, () => (1 - Math.random()) ** (-1 / EPS));
  const total = c => limits.filter(x => x >= c).length * c;      // ⟨двигунів × вугілля на двигун|engines × coal per engine⟩
  const start = total(10);
  const row = [10, 5, 2.5, 1].map(c => c + ' ⟨т|t⟩: ' + Math.round(100 * total(c) / start) + '%');
  console.log('EPS =', EPS, '|', row.join(', '));
}
