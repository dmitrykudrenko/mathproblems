# ⟨16 мурах на колі 100 см, 1 см/с, випадкові місця і напрямки; зустрілися — обидві розвернулися. Чи червона на старті через 100 с?|16 ants on a 100 cm circle, 1 cm/s, random spots and directions; when two meet, both turn. Is the red one home after 100 s?⟩
# ⟨Жодних привидів: рухаємо мурах від зіткнення до зіткнення.|No ghosts: we move the ants from one collision to the next.⟩
import random

C, N, T, RUNS = 100, 16, 100, 20_000

home = turns = 0
for _ in range(RUNS):
    p = sorted(random.random() * C for _ in range(N))       # ⟨мураха i+1 — наступна за годинниковою|ant i+1 is the next one clockwise⟩
    d = [random.choice((1, -1)) for _ in range(N)]         # ⟨+1 за годинниковою, −1 проти|+1 clockwise, −1 counterclockwise⟩
    red = random.randrange(N)
    t = path = 0.0                                         # ⟨path: скільки см червона пройшла з урахуванням напрямку|path: how far the red ant went, with sign⟩
    while True:
        # ⟨найближче зіткнення: мураха за годинниковою наздоганяє зустрічну попереду через половину проміжку|the next collision: a clockwise ant meets the oncoming one ahead after half the gap⟩
        dt, k = float("inf"), -1
        for i in range(N):
            j = (i + 1) % N
            if d[i] == 1 and d[j] == -1:
                g = (p[j] - p[i]) % C / 2
                if g < dt:
                    dt, k = g, i
        dt = min(dt, T - t)
        path += d[red] * dt
        p = [(q + s * dt) % C for q, s in zip(p, d)]
        t += dt
        if t >= T - 1e-12:
            break
        j = (k + 1) % N
        d[k], d[j] = -d[k], -d[j]                          # ⟨обидві розвертаються|both turn around⟩
        turns += red in (k, j)
    off = path - round(path / C) * C                       # ⟨відхилення від старту по колу|distance from the start along the circle⟩
    home += abs(off) < 1e-6

print(f"⟨Червона на старті|Red ant home⟩: {home / RUNS:.2%} (⟨теорія|theory⟩ 1609/8192 = {1609 / 8192:.2%}, ⟨навмання|at random⟩ 1/16 = 6.25%)")
print(f"⟨Розворотів червоної в середньому|Red ant turnarounds on average⟩: {turns / RUNS:.2f} (⟨теорія|theory⟩ 15)")
