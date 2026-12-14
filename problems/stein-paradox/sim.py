# ⟨12 менеджерів зі справжніми конверсіями від 15 до 35 %. Результат тижня = справжня конверсія + шум ±6 в. п.|12 reps with true conversions from 15 to 35%. A week's result = the true conversion + noise of ±6 points.⟩
# ⟨Порівнюємо сумарну квадратичну помилку: результат «як є» проти підтягнутого до середнього (Джеймс–Стейн).|We compare the total squared error: the result “as is” versus the result pulled toward the average (James–Stein).⟩
import random

T, NOISE, N = [27, 19, 33, 23, 15, 29, 25, 21, 35, 17, 31, 25], 6, 100000
p = len(T)
own = pulled = wins = 0
for _ in range(N):
    x = [t + random.gauss(0, NOISE) for t in T]
    m = sum(x) / p
    S = sum((v - m) ** 2 for v in x)
    B = min(1, (p - 3) * NOISE ** 2 / S)  # ⟨яку частку шляху до середнього пройти|share of the way to the average⟩
    a = sum((v - t) ** 2 for v, t in zip(x, T))
    c = sum((m + (1 - B) * (v - m) - t) ** 2 for v, t in zip(x, T))
    own += a
    pulled += c
    wins += c < a
print("⟨Помилка підтягнутого, «як є» = 100|Pulled error, “as is” = 100⟩:", f"{100 * pulled / own:.1f}")
print("⟨Частка тижнів, коли підтягнутий точніший|Share of weeks pulled is closer⟩:", f"{100 * wins / N:.1f}%")
