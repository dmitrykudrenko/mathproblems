// ⟨1000 людей по колу, кожен знає 5 сусідів з кожного боку. H людей заводять ще по 10 випадкових знайомих.|1000 people in a circle, each knows 5 neighbours on each side. H of them make 10 random acquaintances each.⟩
const N = 1000, RUNS = 20;
const rnd = () => Math.floor(Math.random() * N);
function steps(H) {
  const g = Array.from({ length: N }, () => new Set());
  const tie = (a, b) => { g[a].add(b); g[b].add(a); };
  for (let i = 0; i < N; i++) for (let j = 1; j <= 5; j++) tie(i, (i + j) % N);
  for (let h = 0; h < H; h++) {
    const u = rnd(), want = g[u].size + 10;
    while (g[u].size < want) { const v = rnd(); if (v !== u) tie(u, v); }
  }
  let sum = 0;
  for (let s = 0; s < N; s++) {                       // ⟨найкоротші шляхи від кожної людини до всіх|shortest routes from every person to all the others⟩
    const d = new Array(N).fill(-1), queue = [s]; d[s] = 0;
    for (const u of queue) for (const v of g[u]) if (d[v] < 0) { d[v] = d[u] + 1; sum += d[v]; queue.push(v); }
  }
  return sum / (N * (N - 1));
}
for (const H of [0, 1, 2, 5, 10]) {
  let s = 0;
  for (let r = 0; r < RUNS; r++) s += steps(H);
  console.log('⟨містків|connectors⟩: ' + H + ', ⟨кроків у середньому|average steps⟩: ' + (s / RUNS).toFixed(1));
}
