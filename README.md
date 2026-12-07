# mathproblems

**English.** The source of https://mathparadoxes.com/: interactive explainers of maths puzzles where intuition gives the wrong answer, in English and Ukrainian. There are 72 puzzles (the 100 prisoners, the German tank problem, the bus paradox, Monty Hall…), a glossary of 22 terms and 6 themed courses.

Every puzzle page follows the same path: you lock in a guess first (the answer stays hidden until you do), play a small version by hand, run thousands of simulations in the browser, then read why in layers: plain words, then tables, charts and formulas, then some theory and history. Harder variants come last. Some pages also offer the simulation as a short JavaScript and Python snippet to run yourself.

How it's built:
- A static site with no frameworks, libraries or npm. `python3 build.py` turns `problems/`, `glossary/`, `courses/` and `hub/` into `docs/`, which GitHub Pages serves. Each source page has one `<style>` and one `<script>`; the build strips the other language from every page.
- `python3 tools/check.py` builds into a temporary folder and checks that `docs/` is up to date, every inline script parses, no page leaks the other language, and titles and descriptions fit. CI runs the same script.
- Every answer is checked independently, with an exact calculation in Python and a simulation in Node, before a page goes live.
- Answer statistics ("how many people guessed right") come from a tiny Cloudflare Worker with D1 (`stats/`) that stores only anonymous counts per answer.
- I built the first puzzles together with AI to test the idea, and kept going.

The rest of this README is in Ukrainian and documents the build in detail. Author: Dmytro Kudrenko.

---

Інтерактивні пояснення математичних задач, у яких інтуїція помиляється. Українською та англійською.

Сайт: https://mathparadoxes.com/ (англійська) і https://mathparadoxes.com/uk/ (українська).

**Адреси.** Англійська — мова за замовчуванням і живе в корені (`/monty-hall/`), українська має префікс `/uk/` (`/uk/monty-hall/`, `/uk/glossary/…`, `/uk/courses/…`). До листопада 2026 було навпаки: українська в корені, англійська з суфіксом `/en/`. Старі адреси працюють і далі: збірка кладе на кожну стару `…/en/` сторінку-перенаправлення на нову (зберігає `?…` і `#…`; `write_redirects` у build.py), а стару українську `/x/` тепер займає англійська сторінка, з якої скрипт мови веде українських відвідувачів на `/uk/x/`. RSS: `/feed.xml` — англійська, `/uk/feed.xml` — українська; старий `/en/feed.xml` — копія англійської (XML на GitHub Pages не перенаправиш), записи зберегли старі `guid`. Картинки (`og-*.png`) спільні для обох мов і лежать без префікса (`/monty-hall/og-uk.png`).

| Задача | UA | EN |
|---|---|---|
| Парадокс Монті Голла | [/uk/monty-hall/](https://mathparadoxes.com/uk/monty-hall/) | [/monty-hall/](https://mathparadoxes.com/monty-hall/) |
| Задача про ряску в озері | [/uk/duckweed-lake/](https://mathparadoxes.com/uk/duckweed-lake/) | [/duckweed-lake/](https://mathparadoxes.com/duckweed-lake/) |
| Парадокс днів народження | [/uk/birthday/](https://mathparadoxes.com/uk/birthday/) | [/birthday/](https://mathparadoxes.com/birthday/) |
| Парадокс хибнопозитивного тесту | [/uk/false-positive/](https://mathparadoxes.com/uk/false-positive/) | [/false-positive/](https://mathparadoxes.com/false-positive/) |
| Правило 37%: задача про секретаря | [/uk/secretary-problem/](https://mathparadoxes.com/uk/secretary-problem/) | [/secretary-problem/](https://mathparadoxes.com/secretary-problem/) |
| Парадокс Сімпсона | [/uk/simpson-paradox/](https://mathparadoxes.com/uk/simpson-paradox/) | [/simpson-paradox/](https://mathparadoxes.com/simpson-paradox/) |
| Парадокс двох дітей | [/uk/two-children/](https://mathparadoxes.com/uk/two-children/) | [/two-children/](https://mathparadoxes.com/two-children/) |
| Голка Бюффона | [/uk/buffon-needle/](https://mathparadoxes.com/uk/buffon-needle/) | [/buffon-needle/](https://mathparadoxes.com/buffon-needle/) |
| Парадокс дружби | [/uk/friendship-paradox/](https://mathparadoxes.com/uk/friendship-paradox/) | [/friendship-paradox/](https://mathparadoxes.com/friendship-paradox/) |
| Мотузка навколо Землі | [/uk/rope-around-earth/](https://mathparadoxes.com/uk/rope-around-earth/) | [/rope-around-earth/](https://mathparadoxes.com/rope-around-earth/) |
| 100 в'язнів і 100 коробок | [/uk/hundred-prisoners/](https://mathparadoxes.com/uk/hundred-prisoners/) | [/hundred-prisoners/](https://mathparadoxes.com/hundred-prisoners/) |
| Тест когнітивної рефлексії | [/uk/cognitive-reflection/](https://mathparadoxes.com/uk/cognitive-reflection/) | [/cognitive-reflection/](https://mathparadoxes.com/cognitive-reflection/) |
| Скільки наліпок на альбом | [/uk/coupon-collector/](https://mathparadoxes.com/uk/coupon-collector/) | [/coupon-collector/](https://mathparadoxes.com/coupon-collector/) |
| Регресія до середнього | [/uk/regression-to-mean/](https://mathparadoxes.com/uk/regression-to-mean/) | [/regression-to-mean/](https://mathparadoxes.com/regression-to-mean/) |
| Парадокс двох конвертів | [/uk/two-envelopes/](https://mathparadoxes.com/uk/two-envelopes/) | [/two-envelopes/](https://mathparadoxes.com/two-envelopes/) |
| Серії в підкиданні монети | [/uk/coin-streaks/](https://mathparadoxes.com/uk/coin-streaks/) | [/coin-streaks/](https://mathparadoxes.com/coin-streaks/) |
| Парадокс Бертрана | [/uk/bertrand-paradox/](https://mathparadoxes.com/uk/bertrand-paradox/) | [/bertrand-paradox/](https://mathparadoxes.com/bertrand-paradox/) |
| Гра Пенні | [/uk/penney-game/](https://mathparadoxes.com/uk/penney-game/) | [/penney-game/](https://mathparadoxes.com/penney-game/) |
| Парадокс автобуса | [/uk/inspection-paradox/](https://mathparadoxes.com/uk/inspection-paradox/) | [/inspection-paradox/](https://mathparadoxes.com/inspection-paradox/) |
| Задача про німецькі танки | [/uk/german-tank-problem/](https://mathparadoxes.com/uk/german-tank-problem/) | [/german-tank-problem/](https://mathparadoxes.com/german-tank-problem/) |
| Санкт-Петербурзький парадокс | [/uk/st-petersburg-paradox/](https://mathparadoxes.com/uk/st-petersburg-paradox/) | [/st-petersburg-paradox/](https://mathparadoxes.com/st-petersburg-paradox/) |
| Закон Бенфорда | [/uk/benford-law/](https://mathparadoxes.com/uk/benford-law/) | [/benford-law/](https://mathparadoxes.com/benford-law/) |
| Отруєне вино і щури | [/uk/poisoned-wine/](https://mathparadoxes.com/uk/poisoned-wine/) | [/poisoned-wine/](https://mathparadoxes.com/poisoned-wine/) |

## Структура

```
hub/
  page.html    головна (обидві мови); у <!--PROBLEMS--> збірка вставляє тизери задач
  meta.json    SEO головної
  assets/      og-uk.png, og-en.png
problems/<slug>/
  page.html    сторінка задачі; обидві мови поруч (class="uk" / class="en")
  teaser.html  блок задачі на головній: умова, «інтуїція / насправді», міні-гра
  meta.json    order, published, updated, topics, level, about (Wikipedia); title, description, FAQ, картка — для кожної мови
  assets/      og-uk.png, og-en.png (1200×630)
books.json     книжки для блоку «Що почитати» (автор uk/en, назва, рік, ISBN, українське видання)
site.css       спільний вигляд усіх сторінок (підключається після стилів сторінки)
tools/og.py    малює картинки для соцмереж (macOS: qlmanage + sips)
tools/check.py перевірки перед комітом (їх же запускає GitHub Actions на кожен PR)
brand/         логотип: mark.svg (знак), lockup-uk/en(-dark).svg; favicon.svg у корені — той самий знак
build.py       збирає сайт у docs/
docs/          готовий сайт (GitHub Pages публікує з main:/docs)
```

## Сторінка після підтвердження підписки

`pages/subscribed/` → https://mathparadoxes.com/subscribed/ (українська: `/uk/subscribed/`). Сюди веде посилання «Підтвердити підписку» з листа розсилки. Сторінка не індексується і не потрапляє в sitemap; `picks` у `meta.json` задає три задачі, які вона пропонує.

## Збірка

```bash
python3 build.py
```

Без залежностей, потрібен лише Python 3. Сайт живе на https://mathparadoxes.com (файл `docs/CNAME` пише збірка).
Для іншого домену: `python3 build.py --base-url https://example.com/`.
Після змін у `problems/` перезберіть сайт і закомітьте `docs/` разом з ними.
Скрипт тизера (`<script>` у `teaser.html`) збірка виносить у `docs/teasers/<slug>-<hash>.js`, а головна завантажує його, лише коли картка наближається до екрана (IntersectionObserver). Тож тизер має бути самодостатнім: шукати свій корінь за id і не чекати `DOMContentLoaded`.

```bash
python3 tools/check.py
```

Перевіряє, що збірка проходить і `docs/` з нею збігається, що вбудовані скрипти й JSON-LD без синтаксичних помилок,
що на uk-сторінках немає `class="en"` (і навпаки), що `<title>` ≤ 70 символів, а description ≤ 160,
і що в робочій теці немає дублікатів iCloud на кшталт `index 2.html`. Потрібен Node.js. Ширину 375px і консоль браузера
перевіряйте вручну.

## Нова задача

1. Створіть `problems/<slug>/` з `page.html`, `teaser.html` і `meta.json` (поле `order` задає місце на головній, `published` і `updated` — дати у форматі `YYYY-MM-DD`, `topics` — теми для фільтрів на головній: один чи кілька ключів із `TOPICS` у build.py: interview, conditional, chance, stats, games, quick; `level` — скільки математики потрібно читачеві: 1 — для всіх, 2 — шкільна математика, 3 — поглиблено (сподівання, дисперсія, кореляція, логарифми, ряди). Оцінюємо те, що видно в основному шляху: шапку, умову, раунди 1–4 з графіками; картка «Для тих, хто любить формули», блоки «Підтеорія» і раунд 5 не рахуються. Рівень не каже, наскільки задача підступна. Він показується маленьким значком на картці на головній і в шапці сторінки; клік по значку відкриває підказку з посиланням «Усі задачі цього рівня», яке фільтрує головну (`?l=1`, над списком рядок «Показано задачі рівня…» з кнопкою «Показати всі»). Окремого ряду фільтрів за рівнем навмисно немає. Рівень також дає `educationalLevel` у JSON-LD).
2. Додайте тексти задачі в `tools/og.py` і запустіть `python3 tools/og.py`.
3. `python3 build.py` додасть сторінки, тизер на головну, записи в sitemap і RSS.

Після помітної правки задачі оновіть `updated` у її `meta.json`: дата йде в `dateModified`, `lastmod` у sitemap і `atom:updated` у RSS.

## Без спойлерів

Відповідь не видно, доки відвідувач не відповів сам або не попросив її показати.

- `class="sp-before"` видно лише до відповіді, `class="sp-after"` лише після. Сторінка задачі має `<html data-spoil>`, картка на головній `<article data-spoil>`.
- Кнопка «Сховати відповідь» (атрибут `data-unsolve`) знову ховає відповідь, щоб показати сайт комусь зі свого екрана: на сторінці під кнопками першого екрана, на кожній картці під відповіддю, а «Сховати всі відповіді» над списком задач. Ці кнопки додає спільний скрипт сам.
- Елемент з атрибутом `data-solve` відкриває відповідь кліком. У скрипті сторінки `mpSolve()` позначає задачу розв'язаною (подія `solved` на `document`), `mpSolved()` перевіряє стан. Вибір запам'ятовується в localStorage, тож картка і сторінка відкриваються разом.
- Раунди після першого, які розкривають розв'язок, обгортаються в `<div class="sp-rounds">`, а перед ними стоїть картка `<section class="round sp-gate">` з вибором: «Відповісти в раунді 1», «Йти далі» (`data-solve`) і «Завжди показувати всі раунди» (`data-rounds="open"`). Останнє запам'ятовується для всього сайту (`mp-rounds` у localStorage, клас `rounds-open` на `<html>`): раунди видно одразу, а вгадування в першому раунді працює як і раніше. Такий браузер не голосує в статистиці відповідей. На початку `sp-rounds` рядок `.rounds-on` з кнопкою `data-rounds="gate"` повертає картку. Скрипт сторінки отримує подію `rounds` і перемальовує графіки, які були сховані. Так зроблено на всіх сторінках задач: картка стоїть одразу після раунду, де відповідають (у monty-hall після гри в раунді 2).
- Перший екран сторінки містить лише умову й питання, відповідь показує перший раунд з вгадуванням. Міні-гра на картці нічого не показує до першого кліку.
- `share` у `meta.json` (назва й питання) іде в og:/twitter:-теги, щоб превʼю посилання не видавало відповідь. `<title>` і description лишаються з відповіддю для пошуку. OG-картинки (`tools/og.py`) теж без відповідей.

## Поле відповіді в першому раунді

Числову відповідь вводять через спільний елемент `<mp-guess id="guess-n" min="0" max="100" value="50" unit="%"></mp-guess>` (скрипт `GUESS_SCRIPT` у build.py, стилі в site.css). Велике число — це поле: його можна набрати точно (кома або крапка), −/+ крокують на `step`, повзунок лишається для грубого вибору. Для скрипту сторінки він поводиться як `<input>`: `guessed = +guessIn.value`, події `input` і `change`, `.min`, `.max`, `.disabled`. Окремий `.val` і рядок `.scale` під ним не потрібні.

- `fine` — точність набраного числа (типово дорівнює `step`).
- `scale="p"` — шкала 0–100 % з дрібнішими краями: 0–5 і 95–100 займають по п'ятій частині повзунка, тож 0,5% чи 99% легко поставити. `scale="log"` — логарифмічна між `min` і `max`, повзунок тримає дві значущі цифри.
- `zones="chance"` або `zones="share"` — під повзунком кнопки зон з межами 5, 35, 65, 95 % (на смузі повзунка це проміжки). Кнопка названа частотою для середини зони: «1 з 40 · 1 з 5 · 1 з 2 · 4 з 5 · 39 з 40», під нею діапазон. Клік ставить відповідь посередині зони, далі її уточнюють. Слова на кшталт «рідко» чи «навпіл» оцінювали б відповідь, а в частині задач саме вона і є несподіванкою (31% у 100 в'язнів — це «рідко»?). Ці зони однакові на всіх сторінках. Зараз жодна задача їх не використовує, бо в кожної свої зони (наступний пункт).
- `zones="0.1:Безнадійно|Hopeless;15:Мізерний шанс|Slim chance;…"` — власні зони задачі: «верхня межа:uk|en» через `;`, остання межа дорівнює `max`. Під повзунком вони стоять списком рядків (назва ліворуч, діапазон праворуч), рядок поточної відповіді підсвічено. На повзунку кожна зона займає однакову частину, тож вузьку зону на кшталт 0–0,1% так само легко поставити, як широку; `scale` і `ticks` тоді не потрібні. На цілочисельних шкалах наступна зона починається на крок після межі (2–15, 16–30), зона з однієї межі показує одне число («65»). Правила для назв: кожна зона — версія, у яку читач може вірити, в одній величині (не змішувати «пів року» і «клас»), з опорами з умови (шанс одного в'язня 50%, 365 днів), без оцінок на кшталт «насправді». Межі ставимо так, щоб клік по зоні з правильною відповіддю (середина зони, округлена до кроку зони) потрапляв у `poll.right` з meta.json, а хибна інтуїтивна відповідь (183 дні, 19 хвилин, 1000 щурів) лежала в іншій зоні. Ігри з відповідями натовпу (guess-two-thirds, travelers-dilemma) лишаються без зон, щоб назви не підштовхували вибір.
- `ticks="1,10,100"` — числа під повзунком (типово п'ять рівних кроків або межі зон); `0.1:1 мм|1 mm` дає підпис. `unit` і підписи можуть бути `uk|en`; одиниця з пробілом на початку (`" см| cm"`) стоїть окремим словом.
- Клас `mp-g-sm` — менший варіант для кількох питань поспіль (two-children).

## Статистика відповідей

Наприкінці першого раунду, коли відповідь уже відкрита, блок «Як відповідають інші» показує, скільки людей відповіло і яка частка відповіла правильно. Поки відповідей менше 30 (`POLL_MIN` у build.py), блоку немає зовсім: кілька голосів лише вводили б в оману. Ігри без правильної відповіді (`crowd`) до 30 голосів грають проти ботів і не називають кількість голосів.

- Сторінка передає відповідь відвідувача в `mpSolve(guessed)`. Рахується лише перша відповідь із браузера, і лише якщо до неї розв'язок не відкривали (`mp-voted:<slug>` у localStorage; «Сховати відповідь» його не скидає). Браузер автора (`?notrack` або `?notrack=1`, назад `?notrack=0`), браузер Claude, автоматизовані браузери і боти не голосують і ніде не рахуються (`window.mpNoTrack`, правило однакове з leanemailmarketing.com і workshoparena.io).
- `poll` у `meta.json` визначає, що вважати правильним: `"right"` — діапазони `[від, до]` для числа і точні рядки для решти, `"each"` — діапазон на кожну частину відповіді-масиву (ключ `a|b|c`), `"round"` — id розділу, якщо це не `guess`. Значення беруться в тих самих одиницях, що й `guessed` у скрипті сторінки.
- Бекенд — Cloudflare Worker з D1 у теці `stats/`. Він зберігає лише лічильник на трійку (задача, ключ відповіді, скільки підказок було відкрито перед відповіддю): без IP, cookies і часу. Приймає POST лише з mathparadoxes.com: локальні й тестові збірки до живої статистики не пишуть.
- Під вступом до обговорення є питання «Рівень «…» відповідає задачі?» з кнопками «Ні, складніше / Так / Ні, простіше». Голос іде в той самий воркер як окрема задача `<slug>-lvl` із ключем `<голос>.<рівень>` (`harder.2`, `right.2`, `easier.2`), тож у статистику відповідей він не змішується, а після зміни рівня старі голоси видно окремо. Один голос із браузера (`mp-lvote:<slug>-lvl`), назад показується лише подяка. Подивитися:
  `npx wrangler d1 execute mathparadoxes-stats --remote --command "SELECT slug, k, SUM(n) AS n FROM votes WHERE slug LIKE '%-lvl' GROUP BY slug, k ORDER BY slug, k"`
- `STATS_API` у `build.py` — адреса воркера. Порожній рядок вимикає блок. Для локальної перевірки збирайте з `--stats-api ""`; щоб перевірити сам блок статистики, запустіть воркер локально (`npx wrangler dev --local` у `stats/`, власна D1 без живих даних, origin localhost треба тимчасово додати в `ORIGINS` і не комітити) і `python3 build.py --out /tmp/site --stats-api http://localhost:8787/`.

### Словник

Підпроєкт у теці `glossary/`: терміни з пояснень (медіана, середнє, математичне сподівання, кореляція…), пояснені через парадокси й симуляції, у дусі решти сайту.

- `glossary/terms.json` — по запису на термін: `id`, стаття `page`, і для кожної мови `name`, `forms` (усі словоформи, за якими термін шукається в тексті, для української всі відмінки), `short` (визначення одним реченням) і `hook` (маленький парадокс навколо терміна). Гачок ніколи не розкриває відповідь задачі сайту.
- `glossary/<page>/page.html` і `meta.json` — статтею: гачок у шапці, визначення, симуляція, «коли що брати», цікаві наслідки. `meta.json` має `name`, `title`, `description`, `og_alt`, `published`, `updated` і `problems` — задачі, де термін важливий (показуються з питанням, без відповіді). У сторінці `<!--PROBLEMS-->` і `<!--TERMS-->` замінюються на ці задачі й інші терміни.
- `glossary/index.html` і `index.json` — сторінка-зміст `/glossary/` з картками всіх термінів.
- На сторінках задач збірка робить першу появу кожного терміна в абзацах раундів 4 і 5 посиланням на статтю (не в посиланнях, кнопках і скриптах). Клік відкриває картку з визначенням, гачком і посиланням на статтю, а пошуковики бачать звичайне посилання. У статтях словника перша згадка інших термінів теж стає посиланням.
- «Словник →» стоїть поруч з «Усі задачі →» під блоком «Ще задачі» на кожній сторінці задачі, а також у підвалі головної, «Що почитати» і на сторінці 404.
- Статті потрапляють у sitemap.

### Мітки варіантів

Окремі латинські A, B, C у тексті сторінок (варіант B, гравці A і B) збірка обгортає в `<span class="vl">` — тонку рамку з `site.css`, щоб мітку не читали як «а» чи «в». Скрипти, формули (`.formula`, `.fx`, MathML), `sub`/`sup`, назви книжок на кшталт «A Case Study» та ініціали не чіпаються; в англійській артикль «A» на початку речення лишається як є. Кириличні мітки (кандидати А і Б, міста А і Б) треба позначати вручну: `<span class="vl">А</span>`. Текст, який пише JavaScript, рамки не отримує.

Тим самим проходом збірка склеює числа нерозривним пробілом, щоб рядок не розривався всередині числа: групи розрядів (10 000), число з одиницею (75 км, 10 $, 3 млн, 5 km), а в українській ще й пробіл перед тире, щоб рядок не починався з «—». У джерелах можна писати звичайні пробіли. Числа, які виводить JavaScript, `toLocaleString("uk-UA")` уже склеює сам.

### Курси

Підпроєкт у теці `courses/`: тематичні шляхи для певних читачів, наприклад «Парадокси A/B-тестування» для маркетологів. Курс розповідає одну історію розділами, перекладає класичні задачі мовою аудиторії в коротких інтерактивних кейсах, веде на задачі з каталогу й терміни зі словника і закінчується чеклістом. Класичну задачу не дублюють окремою сторінкою: курс адаптує її кейсом і посилається на неї.

- `courses/<name>/meta.json`: `order` (місце серед курсів: не дата додавання, а групування зі спорідненими курсами, логічна послідовність від основ до того, що на них спирається, і популярність за статистикою `open`; щоразу, як додаємо курс, переглядаємо порядок усіх), `published`, `updated`, `level`, `audience` (для кого, по мовах), `chapters` (`id`, назви, `problems` — задачі каталогу, на які веде розділ), і для кожної мови `name`, `title`, `description`, `og_alt`, `card`.
- `courses/<name>/page.html`: один `<style>`, розмітка, один `<script>`. Збірка підставляє `<!--PROBLEM:slug-->` (картка з питанням задачі й позначкою «розв'язано»), `<!--TERMS:id,id-->` (картки словника), `<!--PROGRESS-->` (скільки задач курсу розв'язано), `<!--MORE-->`, `{{P:slug}}`, `{{HOME}}`, `{{BRAND}}`, `{{COURSES}}`, `{{GLOSSARY}}`. Перша згадка терміна в абзацах розділів стає посиланням на словник. Блок `<div class="cs-after" data-after="slug">` прихований, доки задачу не розв'язано (кнопка «Показати висновок» відкриває лише його).
- Розділи курсу: `chapters` у `meta.json` мають `id`, назви, `problems`, `part` (частина курсу, складність зростає від частини до частини), `needs` (розділи, без яких цей не зрозуміти: якщо читач їх не пройшов, збірка показує під заголовком рожеву примітку з посиланнями) і `check` (`false` для розділів без питання, наприклад чеклісту).
- Кожен розділ починається з питання «спершу вгадайте» (`.cs-quiz`), відповідь позначає розділ пройденим (`mpCourseDone(id)`, `localStorage` `mp-course:<name>`). Прогрес угорі рахує пройдені розділи й розв'язані задачі з каталогу, кнопка «Почати курс спочатку» скидає його. Висновок `<div class="cs-after" data-after-ch="ch-3">` відкривається після відповіді в розділі.
- Підсторінки курсу: `courses/<name>/<sub>/page.html` + `meta.json` (`published`, `updated`, для кожної мови `name`, `title`, `description`, `og_alt`) збираються в `/courses/<name>/<sub>/`, наприклад інструмент «Перевірте свій тест» (`courses/ab-testing/check/`). Плейсхолдери ті самі, плюс `{{COURSE}}` (адреса курсу) і `{{CH:ch-N}}` (посилання на розділ); зі сторінки курсу на підсторінку веде `{{SUB:check}}`. На інший курс чи його підсторінку веде `{{C:ab-testing}}` (`{{C:ab-testing}}#ch-5`, `{{C:ab-testing/check}}`): збірка перевіряє, що такий курс є. У скрипті підсторінки `/*PUZZLES:slug,slug*/` стає JSON-списком задач каталогу (адреса, назва й питання з `share`, рівень і три підказки з `hints`), так працює «Тренажер співбесіди» (`courses/interview-puzzles/trainer/`). `{{BOOKS}}` веде на полицю книжок. Картинка для соцмереж: ключ `course-<name>--<sub>` у `tools/og.py`.
- Статистика проходження без cookies: той самий воркер рахує для задачі `course-<name>` один раз із браузера ключі `open`, `<розділ>.r` / `<розділ>.w` (перша відповідь у розділі правильна чи ні) і події сторінки (`mpCourseEvent`, наприклад `exam.5`, `plan.copy`, `share`). Де читачі відпадають, видно так:
  `npx wrangler d1 execute mathparadoxes-stats --remote --command "SELECT k, SUM(n) AS n FROM votes WHERE slug = 'course-ab-testing' GROUP BY k ORDER BY k"`
  Посилання «Продовжити з розділу N» у блоці прогресу веде до першого розділу без відповіді.
- Збірка додає блок «Курси» під списком задач на головній, сторінку `/courses/` (`courses/index.html`, `index.json`), посилання «Курси» в підвалі, плашку «Курс «…» · розділ k з N» на сторінках задач курсу, JSON-LD `Course` і записи в sitemap. Спільні стилі `.cs-*` і `.mp-course*` лежать у `site.css`.
- Картинку для соцмереж малює `tools/og.py` (ключ `course-<name>`), вона лягає в `courses/<name>/assets/` Вона ж стоїть картинкою на картці курсу на головній і на `/courses/` (ілюстрація з правої частини на тлі курсу), тож без неї новий курс не публікуємо. Лише один курс: `python3 tools/og.py course-<name>`.

### Блог «Парадокси в житті»

Статті від першої особи: `blog/<slug>/page.html` + `meta.json` (`published`, `updated`, `tags`, для кожної мови `title`, `description`), список — `blog/index.html` і `index.json`. **Теги**: словник у `blog/index.json` → `tags` (ключ і назва двома мовами, порядок = порядок чипів), у `meta.json` статті — список ключів, щонайменше один; збірка зупиняється на невідомому ключі. Над списком постів — один рядок чипів «Усі» + теги; тег, який стоїть на всіх постах, не показується, бо нічого не фільтрує. `?t=<ключ>` відкриває список уже відфільтрованим. Мета тегів — щоб блог не виглядав як добірка подій: позначайте, чи історія з власного досвіду (`work`), чи розбір кіно, серіалу або гри (`screen`), і тему (`game-theory`, `marketing`, нові — за потреби). У кожної нової статті має бути картинка-прев'ю: ключ `blog-<slug>` у `tools/og.py` (два рядки назви, питання, `TINT` як `--tint` сторінки, малюнок у `extra_visual`), потім `python3 tools/og.py blog-<slug>`. Картинка лягає в `blog/<slug>/assets/og-<lang>.png` і стає og:image статті, картинкою картки в списку блогу та в блоці «Парадокси в житті» на сторінках задач.

**Відео-версія статті.** Якщо до статті є довге відео на YouTube (`video/long-<slug>.mjs`, див. `video/README.md`), додайте в `meta.json` `"video": {"youtube": "<id>", "duration": "PT11M5S", "uploaded": "YYYY-MM-DD", "dub": ["uk"]}` (`dub` — мови, доріжки яких додано до того самого відео в Studio → Мови) і покладіть обкладинки `blog/<slug>/assets/video-<lang>.jpg` (640×360, з `video/out/long-<slug>-<lang>-thumb.png`: `sips -s format jpeg -s formatOptions 80 -Z 640 … --out …`). Збірка сама ставить на початок `<article>` невелику картку: обкладинка з кнопкою ▶, «Відео-версія статті · N хв», для мов із `dub` підказка, як увімкнути доріжку (вбудований плеєр сам її не вибирає), і посилання «Підписатися на канал» (`?sub_confirmation=1` відкриває рідне вікно підписки YouTube). Плеєр (youtube-nocookie) вантажиться лише після кліку, тож сторінка не важчає; у JSON-LD статті додається `VideoObject`. У `page.html` нічого писати не треба.

### Пошук

Кнопка «Пошук» у верхньому меню кожної сторінки (а також `/` чи Ctrl/⌘K, або `?q=…` в адресі) відкриває палітру над сторінкою: задачі, курси, окремі розділи курсів і статті словника, з вкладками «Усе / Задачі / Курси / Словник», підсвіченими словами й позначкою ✓ для розв'язаного. Без запиту палітра показує нещодавно відкриті сторінки. Індекс `docs/uk/search.json` і `docs/search.json` збірка складає сама (`search_index` у `build.py`) і вантажить при першому наведенні на кнопку. У ньому лише текст без спойлерів: назва з `card.title`, питання з `share`, теги, теми, рівень і `about.name`, і все це ще й іншою мовою: запит будь-якою мовою знаходить сторінку, а показує її мовою сайту («Monty Hall» на українській версії, «медіана» на англійській); `description` і відповіді туди не потрапляють. Пошук прощає закінчення, одну помилку, апостроф, і/и/ї/й та е/є; одруківки й шматки слів враховує лише тоді, коли точніших збігів немає. Головна має JSON-LD `SearchAction` з адресою `?q=`.

### Шари в 4-му раунді

Пояснення 4-го раунду можна розкласти на три шари, від простого до складного: `<div class="mp-layer" data-layer="easy">` («На пальцях»: картинки, аналогії, маленькі числа), `strict` («Строго»: таблиці, графіки, формули), `deep` («Глибше»: узагальнення, теорія, історія), саме в такому порядку, кожен зі своїм `<div class="why-grid">` усередині. Усі шари видно одразу; заголовки, кнопку «Сховати на всіх задачах» і рядок «Шар … приховано · Показати» додає збірка. Приховані шари пам'ятаються в `mp-layers-hidden` для всіх сторінок, а кожне «сховати» і «показати» рахує той самий воркер як задачу `<slug>-layer` з ключем `hide.<шар>` або `show.<шар>`:
  `npx wrangler d1 execute mathparadoxes-stats --remote --command "SELECT slug, k, SUM(n) AS n FROM votes WHERE slug LIKE '%-layer' GROUP BY slug, k ORDER BY slug, k"`
Шари є на всіх сторінках; «Глибше» лише там, де для нього є змістовні картки.

### Код симуляції для розробників

Якщо в папці задачі є `sim.js` і `sim.py` (лише парою), збірка додає в кінець 3-го раунду (`id="sim"`) згорнутий блок «Перевірте самі в коді» з обома файлами й кнопками «Копіювати». Код короткий, без бібліотек: JavaScript для консолі браузера чи Node, Python лише зі стандартною бібліотекою; він повторює симуляцію сторінки й друкує результат поряд із точним значенням. Коментарі й надруковані слова пишуться як `⟨українською|англійською⟩`, збірка лишає одну мову. Блок має `sp-after`, бо код друкує відповідь; до відповіді на його місці один рядок, що код з'явиться. Числа, які друкує код, перевіряються так само, як математика задачі: запустіть обидві мовні версії в node і python. Відкриття блоку й копіювання рахує воркер як задачу `mp-code` з ключами `<slug>.open`, `<slug>.copy.js`, `<slug>.copy.py`:
  `npx wrangler d1 execute mathparadoxes-stats --remote --command "SELECT k, SUM(n) AS n FROM votes WHERE slug = 'mp-code' GROUP BY k ORDER BY k"`
Зараз код є в задачах про 100 в'язнів, німецькі танки й парадокс автобуса.

### Реальні дані і ви

Необов'язковий раунд `<section class="round mp-real" id="real">` після варіантів (раунд 5) і перед «Цікавими фактами» (і перед «У роботі», яку збірка вставляє сама). Дві частини: «Перевірте на собі» (`.mp-real-me`) — читач вводить власні числа: свою дату народження, номери, які бачив, скільки чекав на зупинці, результати досліду на своїй підлозі, — і бачить парадокс у них; і реальні дані (`.mp-real-data`) — невеликі справжні набори, вбудовані масивом у скрипт сторінки, з рядком «Джерело» (`.mp-real-src`), а в коментарі скрипту — адреса й дата завантаження. Дані звіряємо з другим джерелом, числа перевіряємо, як і всю математику. Роблять секцію лише там, де зв'язок природний: якщо кейс притягнуто за вуха, краще без нього. Один ввід або один повзунок замість панелі налаштувань. Зараз секція є в задачах про 100 в'язнів, ряску, хибнопозитивний тест, німецькі танки, парадокс очікування, голку Бюффона, дилему мандрівника, парадокс Сімпсона, закон Бенфорда, дні народження, двох дітей і Монті Голла.

### У роботі

Якщо в папці задачі є `work.json`, збірка ставить перед «Цікавими фактами» секцію «Бонус · У роботі»: дві-три картки про те, де математика задачі вирішує щось у маркетингу, аналітиці, продукті чи бізнесі. Кожна картка — `{"role", "title", "situation", "trap", "plan", "source"?}`, кожне значення `{"uk": …, "en": …}` (можна inline HTML); на сторінці це «Ситуація → Де пастка → Як врахувати» і джерело. Лише реальні дані, відомі дослідження або простий розрахунок з реалістичними числами: жодних вигаданих історій і жодних натягнутих прикладів. Якщо зв'язок із роботою слабкий, `work.json` не робимо. Числа перевіряються, як і вся математика. Секція стоїть серед раундів після відповіді, тож може називати відповідь. Перший показ секції на екрані воркер рахує як `<slug>-work` з ключем `seen`. Зараз блок є в задачах про ряску, берегову лінію, парадокс Сімпсона, регресію до середнього, прокляття переможця, помилку тих, хто вижив, хибнопозитивний результат, закон Бенфорда, парадокс дружби, парадокс інспекції, розорення гравця, багаторукого бандита й секретаря.

Розгортання (одноразово, потрібен акаунт Cloudflare):

```
cd stats
npx wrangler login
npx wrangler d1 create mathparadoxes-stats      # вставте database_id у wrangler.toml
npx wrangler d1 execute mathparadoxes-stats --remote --file schema.sql
npx wrangler deploy                             # друкує адресу *.workers.dev
```

Потім впишіть адресу в `STATS_API`, запустіть `python3 build.py` і закомітьте `docs/`. Цифри для поста можна взяти так: `npx wrangler d1 execute mathparadoxes-stats --remote --command "SELECT slug, SUM(n) FROM votes GROUP BY slug"`, а розбивку за підказками — `... --command "SELECT slug, h, SUM(n) FROM votes GROUP BY slug, h"` (частку правильних рахує правило `poll` з `meta.json`).

## Обговорення (giscus)

На кожній сторінці задачі перед розсилкою є блок «Обговорення» на [giscus](https://giscus.app):
коментарі зберігаються в GitHub Discussions цього репозиторію, категорія Announcements
(нові теми створює лише giscus). Одна тема на задачу, спільна для обох мов (`data-term` = slug).
Налаштування — `GISCUS` і `DISCUSS_TEXT` у `build.py`; `giscus.json` дозволяє вбудовування лише
на mathparadoxes.com, dmitrykudrenko.github.io і localhost. Модерація — у вкладці Discussions на GitHub.

## Що почитати

Під фактами кожної задачі збірка ставить блок «Що почитати» (перед «Ще задачі»). Книжки описані
один раз у `books.json`; у `meta.json` задачі — `"books": [{"id": "kahneman-tfs", "ch": 17}]`
(або `"where": {"uk": "с. 29", "en": "p. 29"}` замість `ch`). Українська сторінка показує український
переклад, якщо є поле `ua`, і ставить такі книжки першими. Лише номери розділів, без назв (спойлери).
До блоку потрапляє книжка, лише якщо джерело (зміст, пошук у тексті, рецензія) показує, що задача там є;
нотатки перевірки — поза репозиторієм. Ті самі книжки йдуть у JSON-LD як `citation`.
Сторінка-полиця `/books/` (`pages/books/`) збирається з того самого `books.json`: кожна книжка з
задачами й розділами; українською — спершу книжки з перекладом. Книжка, на яку не посилається жодна
задача, зупиняє збірку. Посилання на полицю — у блоці «Що почитати» і в підвалі головної.

## Розсилка (Claspo)

Перед футером кожної сторінки є блок «Розсилка» з порожнім контейнером `#mp-subscribe`.
Форму підписки робимо в Claspo як Inline-віджет і розміщуємо всередині `#mp-subscribe`.
Блок видно завжди; поки Claspo не вставив форму, у контейнері стоїть примітка «Форма підписки
з'явиться тут найближчим часом», яка зникає сама, щойно форма з'являється. Якщо скрипт Claspo
заблоковано (наприклад, розширенням браузера) або форма не з'явилась за 10 секунд (правила показу
Claspo пропустили цього відвідувача), блок ховається повністю.
Тексти блоку — `SUBSCRIBE_TEXT` у `build.py`.

## SEO

- Окрема URL-адреса для кожної мови, у сторінці лише її текст; `hreflang` (uk, en, x-default) і `canonical`.
- Title, description, H1 з ключовою фразою; Open Graph і Twitter Card з картинкою 1200×630.
- JSON-LD: `WebPage` + `LearningResource`, `FAQPage`, `BreadcrumbList`; на головній `WebSite` + `CollectionPage` з `ItemList` задач.
- Головна містить унікальний текст про кожну задачу, H2 з її назвою і описові посилання на сторінку задачі.
- Внутрішні посилання: блок «Ще задачі» під кожною задачею має 6 карток, підібраних за спільними темами (`topics`),
  тегами картки й рівнем. На кожну задачу ведуть щонайменше 3 і зазвичай не більше 8–9 таких блоків, щоб жодна сторінка не лишилася без посилань.
- `sitemap.xml` з альтернативними мовами.
- RSS задач для розсилок і читалок: https://mathparadoxes.com/feed.xml (en) і https://mathparadoxes.com/uk/feed.xml (до листопада 2026 українська була на `/feed.xml`, англійська на `/en/feed.xml`, яка лишилася копією), нові зверху за `published`.
  У пункті лише `share` (назва й питання), OG-картинка й теги картки, без відповіді. Сторінки посилаються на фід через `<link rel="alternate">`.
- Мова: обраний вручну мовний варіант зберігається в cookie `mp_lang` на рік. Без cookie сторінка `/uk/…` лишається
  українською (посилання з DOU чи Telegram відкривається як є, навіть в англійському браузері), а з англійської сторінки
  перша мова браузера uk/ru/be веде на українську, en лишає англійську, інакше вирішує часовий пояс. Боти й
  прев'ю-краулери не перенаправляються.
- Відео YouTube вантажиться лише після кліку по обкладинці (швидке перше завантаження).

Після публікації: додати сайт у Google Search Console і надіслати `https://mathparadoxes.com/sitemap.xml`.
`robots.txt` на GitHub Pages для project-сайту не діє (його читають лише з кореня домену), тому sitemap варто надіслати вручну.
