# ⟨5 команд працюють паралельно. Кожна закінчує в будь-який момент між 6 і 14 тижнями, у середньому за 10.|5 teams work in parallel. Each finishes at any moment between 6 and 14 weeks, 10 on average.⟩
# ⟨Запуск — коли закінчила остання. План, складений із середніх, обіцяє 10 тижнів.|The launch is when the last one finishes. A plan built from averages promises 10 weeks.⟩
import random

N, TEAMS, PLAN = 100000, 5, 10
on_time, total = 0, 0.0
for _ in range(N):
    launch = max(random.uniform(6, 14) for _ in range(TEAMS))  # ⟨чекаємо найповільнішу|wait for the slowest⟩
    if launch <= PLAN:
        on_time += 1
    total += launch
print("⟨Запустилися вчасно|Launched on time⟩:", f"{100 * on_time / N:.1f}%", "⟨точно|exact⟩ 1/32 = 3.1%")
print("⟨Середній запуск, тижнів|Average launch, weeks⟩:", f"{total / N:.2f}", "⟨за планом|planned⟩", PLAN)
