# ⟨1000 людей по колу, кожен знає 5 сусідів з кожного боку. H людей заводять ще по 10 випадкових знайомих.|1000 people in a circle, each knows 5 neighbours on each side. H of them make 10 random acquaintances each.⟩
import random

N, RUNS, STARTS = 1000, 10, 100

def steps(H):
    g = [set() for _ in range(N)]

    def tie(a, b):
        g[a].add(b)
        g[b].add(a)

    for i in range(N):
        for j in range(1, 6):
            tie(i, (i + j) % N)
    for _ in range(H):
        u = random.randrange(N)
        want = len(g[u]) + 10
        while len(g[u]) < want:
            v = random.randrange(N)
            if v != u:
                tie(u, v)
    total = 0
    for s in random.sample(range(N), STARTS):        # ⟨найкоротші шляхи від 100 випадкових людей до всіх|shortest routes from 100 random people to everyone⟩
        d, queue = {s: 0}, [s]
        for u in queue:
            for v in g[u]:
                if v not in d:
                    d[v] = d[u] + 1
                    queue.append(v)
        total += sum(d.values())
    return total / (STARTS * (N - 1))

for H in [0, 1, 2, 5, 10]:
    avg = sum(steps(H) for _ in range(RUNS)) / RUNS
    print(f"⟨містків|connectors⟩: {H}, ⟨кроків у середньому|average steps⟩: {avg:.1f}")
