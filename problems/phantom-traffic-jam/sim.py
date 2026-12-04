# ⟨Кільце 230 м і 22 машини, як в експерименті Сугіями 2008 року. 15 хвилин їдуть звичайні водії, потім машина 0 стає спокійною.|A 230 m ring with 22 cars, as in Sugiyama's 2008 experiment. Ordinary drivers for 15 minutes, then car 0 turns calm.⟩
import math
import random

RING, CARS, CAR, DT = 230.0, 22, 4.0, 0.1   # ⟨метри, секунди|metres, seconds⟩


def human(v, v_ahead, gap):               # ⟨звичайний водій (модель IDM): прискорення, м/с²|an ordinary driver (the IDM model): acceleration, m/s²⟩
    want = 1.5 + max(0.0, 0.56 * v + v * (v - v_ahead) / 3.1)  # ⟨бажаний проміжок: 1,5 м + 0,56 с ходу|the gap it wants: 1.5 m + 0.56 s of travel⟩
    return 1.2 * (1 - (v / 13.9) ** 4 - (want / max(gap, 0.1)) ** 2)


def calm(v, v_ahead, gap, cruise):        # ⟨спокійний водій: тримає крейсерську швидкість і заздалегідь м'яко скидає її, коли наздоганяє|a calm driver: holds a cruising speed and eases off early and gently when catching up⟩
    closing = min(v_ahead - v, 0.0)
    x1, x2, x3 = 4.5 + closing**2 / 3, 5.25 + closing**2 / 2, 6 + closing**2
    w = min(max(v_ahead, 0.0), cruise)
    if gap <= x1: aim = 0.0
    elif gap <= x2: aim = w * (gap - x1) / (x2 - x1)
    elif gap <= x3: aim = w + (cruise - w) * (gap - x2) / (x3 - x2)
    else: aim = cruise
    return max(-3.0, min(1.2, 0.6 * (aim - v)))


def run(seed):
    rnd = random.Random(seed)
    x = [i * RING / CARS + rnd.uniform(-0.3, 0.3) for i in range(CARS)]
    v = [8.13] * CARS                     # ⟨усі рушають рівно, 29 км/год|everyone starts evenly at 29 km/h⟩
    seen = [(x[:], v[:])] * 2             # ⟨водії реагують на те, що було 0,2 с тому|drivers react to what was 0.2 s ago⟩
    last_min = [8.13] * 600               # ⟨швидкість машини 0 за останню хвилину|car 0's speed over the last minute⟩
    report = {}
    for step in range(30 * 600):          # ⟨30 хвилин по 0,1 с|30 minutes in 0.1 s steps⟩
        seen.append((x[:], v[:]))
        xo, vo = seen.pop(0)
        acc = []
        for i in range(CARS):
            j = (i + 1) % CARS
            if i == 0 and step >= 15 * 600:
                cruise = sum(last_min) / 600 + 0.3   # ⟨середнє за хвилину + 1 км/год|the last minute's average + 1 km/h⟩
                acc.append(calm(v[0], v[1], (x[1] - x[0]) % RING - CAR, cruise))
            else:
                acc.append(human(vo[i], vo[j], (xo[j] - xo[i]) % RING - CAR) + 0.2 * rnd.gauss(0, 1))
        for i in range(CARS):
            nv = max(0.0, v[i] + acc[i] * DT)
            x[i] = (x[i] + (v[i] + nv) / 2 * DT) % RING
            v[i] = nv
        last_min = last_min[1:] + [v[0]]
        minute = step // 600
        if minute in (12, 13, 14, 27, 28, 29):   # ⟨міряємо 3 хвилини перед перемиканням і 3 останні|measure 3 minutes before the switch and the last 3⟩
            key = "after" if minute > 15 else "before"
            s, n, st = report.get(key, (0.0, 0, 0))
            report[key] = (s + sum(v) / CARS, n + 1, st + sum(1 for i in range(CARS) if v[i] < 0.3 <= v_prev[i]))
        v_prev = v[:]
    return {k: (s / n * 3.6, st / CARS / 3) for k, (s, n, st) in report.items()}


for seed in range(1, 4):
    r = run(seed)
    print(f"⟨Запуск|Run⟩ {seed}: ⟨усі звичайні|all ordinary⟩ {r['before'][0]:.1f} ⟨км/год|km/h⟩, {r['before'][1]:.1f} ⟨зупинки на машину за хвилину|stops per car a minute⟩; "
          f"⟨один спокійний|one calm⟩ {r['after'][0]:.1f} ⟨км/год|km/h⟩, {r['after'][1]:.1f} ⟨зупинки|stops⟩")
