# ⟨50 000 майстерень. Кожна має випадкову межу: двигун їй вигідний, якщо бере не більше тонн вугілля на рік, ніж ця межа.|50,000 workshops. Each has a random limit: an engine pays off if it takes no more tonnes of coal a year than that.⟩
# ⟨Коли двигун бере вдвічі менше, охочих стає у 2 ** EPS разів більше.|When the engine takes half as much, the takers grow by a factor of 2 ** EPS.⟩
import random

N = 50000
for EPS in [0.5, 1, 1.5]:
    limits = [(1 - random.random()) ** (-1 / EPS) for _ in range(N)]

    def total(c):                                    # ⟨двигунів × вугілля на двигун|engines × coal per engine⟩
        return sum(x >= c for x in limits) * c

    start = total(10)
    row = [f"{c} ⟨т|t⟩: {100 * total(c) / start:.0f}%" for c in [10, 5, 2.5, 1]]
    print("EPS =", EPS, "|", ", ".join(row))
