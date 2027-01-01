# Shorts plan

English first: YouTube [@mathparadoxes](https://www.youtube.com/@mathparadoxes) (channel with a Ukrainian translation) and TikTok [@mathparadoxes](https://www.tiktok.com/@mathparadoxes); Instagram once its review clears. Ukrainian versions (Telegram t.me/mathparadoxes, UA accounts) come later.

## Rhythm

- Three shorts on the first day, so a profile visitor sees a channel, not one clip; then one a day.
- YouTube: upload ahead and schedule. TikTok: at most two a day while the account is new.
- Post around 13:00–18:00 Lisbon (8:00–13:00 US Eastern).
- After two weeks: keep the hooks and problems with the best watch-to-end rate and comments, make more like them.

## How a problem gets picked for the next short

1. **Level 1–2** (CLAUDE.md anchors): arithmetic, simple probability, a picture. Level 3 only for a famous name (100 prisoners, German tank).
2. **Known name people search for** ("… explained", "… paradox"): Shorts are searchable.
3. **One picture carries the hint** in 35–55 s: a rope round the Earth, a coin rolling round a coin, a square that goes missing.
4. **People get it wrong on the site**: answer stats from `stats/` (right / all). Small numbers are a hint, not a fact; never put a percentage on screen until a problem has 100+ answers.
5. **Splits the comments**: two-children, Sleeping Beauty, Monty Hall.

## Queue

Answer stats as of 2026-11-15 (right / answers): tiny samples, only a direction.

| # | Problem | Level | Site stats | Why |
|---|---|---|---|---|
| ✓ | monty-hall | 2 | 4/6 | the classic, splits comments |
| ✓ | birthday | 2 | 0/5 | famous, everyone wrong so far |
| ✓ | hundred-prisoners | 3 | 2/12 | famous, most answered after Simpson |
| ✓ | duckweed-lake | 2 | 2/6 | school-level, quick |
| ✓ | simpson-paradox | 2 | 15/16 | famous name, real medical data |
| 1 | rope-around-earth | 2 | 0/4 | one picture, nobody right so far |
| 2 | two-children | 2 | 0/5 | comment wars, nobody right so far |
| 3 | cognitive-reflection | 1 | – | bat and ball: the best-known wrong intuition |
| 4 | missing-square | 2 | 0/1 | purely visual |
| 5 | coin-rotation | 2 | 0/1 | purely visual, famous SAT question |
| 6 | potato-paradox | 2 | – | one line of arithmetic, big surprise |
| 7 | survivorship-bias | 1 | 0/1 | Wald's planes, an iconic picture |
| 8 | secretary-problem | 2 | 0/3 | "the 37% rule" is a searchable hook |
| 9 | false-positive | 2 | 3/4 | everyday relevance (medical tests) |
| 10 | hilbert-hotel | 1 | 1/1 | infinity, easy to draw |

Next: coin-streaks, german-tank-problem, inspection-paradox, braess-paradox, sleeping-beauty, two-envelopes, zeno-paradox, st-petersburg-paradox, bridge-and-torch, pirates-gold. Leave the A/B-testing and auction pages (ab-test, multiple-testing, revenue-equivalence, ergodicity) for LinkedIn and courses: too much to fit in 50 s.

## Published

| Short | YouTube | TikTok |
|---|---|---|
| monty-hall | [FdN56yiHgYU](https://youtube.com/shorts/FdN56yiHgYU), 2026-11-15 | 2026-11-15 |
| birthday | [KkCBrfnris0](https://youtube.com/shorts/KkCBrfnris0), 2026-11-15 | 2026-11-15 |
| hundred-prisoners | [6EewRMW1mJk](https://youtube.com/shorts/6EewRMW1mJk), 2026-11-15 | 2026-11-15 |
| duckweed-lake | [s-s07-Y8zSo](https://youtube.com/shorts/s-s07-Y8zSo), scheduled 2026-11-16 17:00 Lisbon | scheduled 2026-11-16 17:00 |
| simpson-paradox | scheduled 2026-11-17 17:00 Lisbon | scheduled 2026-11-17 17:00 |

Covers (`cover.mjs`) are on TikTok. YouTube takes custom covers only after the channel is verified by phone (the same step makes description links clickable): upload them then.

## Formats around the puzzles

Besides the puzzle shorts (question → options → pause → hint), six more formats, built with `beats.mjs` (a short is a list of spoken lines with what the screen shows) and `visuals.mjs` (animated pictures: dots, a map, a doubling tower, icons, a stack, a histogram). Each format has its own colour and kicker, and with the puzzles each is a series (`series.mjs`): its own deep background and label (PUZZLE, MOST GET IT WRONG, GLOSSARY, TRUE STORY, TRY IT, COSTLY MISTAKE, THE VOTE) on the sting and the cover.

| Format | Kicker | What it does | Ends with |
|---|---|---|---|
| wrong | MOST PEOPLE GET THIS WRONG | a sourced figure of how many get it wrong, then the question | the guess in the comments |
| word | ONE WORD, 40 SECONDS | a glossary hook, why, where it hits you; gives the full payoff | a question for the comments |
| story | A TRUE STORY | a real story with its numbers | «how did they do it?» → the page |
| try | TRY IT YOURSELF | a real-world experiment | «post your result» |
| cost | A COSTLY MISTAKE | a case where the wrong number cost money or harm | «what did yours cost?» |
| poll | WHAT VISITORS CHOSE | real first votes from the site, none marked right | waits for 100+ answers per problem (`later/`) |

Rules: facts only from the site with its source on screen; never a site puzzle's answer; simulations say they are simulations; the first line is the most surprising fact (no dates first); end with the comments and «link in the profile», since links in Shorts are not clickable; 25–45 s.

## Queue: formats (English), one a day at 17:00 Lisbon

Status 2026-11-16. The YouTube channel is phone-verified (2026-11-16): no ~10-a-day upload cap, and every YouTube short has its custom cover from `out/<id>-en-cover.png`. Links in Shorts descriptions are never clickable on YouTube; the clickable path to the site is the channel header link. TikTok schedules at most 10 days ahead. Titles, descriptions, tags and TikTok captions for every short are in `captions.json`.

| Date | Short | YouTube | TikTok |
|---|---|---|---|
| 11-18 | story-german-tanks | scheduled, cover | scheduled, cover |
| 11-19 | word-mean | scheduled, cover | scheduled, cover |
| 11-20 | cost-pill-scare | scheduled, cover | scheduled, cover |
| 11-21 | wrong-vos-savant | scheduled, cover | scheduled, cover |
| 11-22 | word-logarithm | scheduled, cover | scheduled, cover |
| 11-23 | wrong-mammography | scheduled, cover | scheduled, cover |
| 11-24 | story-literary-digest | scheduled, cover | scheduled, cover |
| 11-25 | wrong-bat-ball | scheduled, cover | scheduled, cover |
| 11-26 | word-combinatorics | scheduled, cover | scheduled, cover |
| 11-27 | story-london-bombs | scheduled, cover | scheduled, cover |
| 11-28 | try-birthday-chat | scheduled, cover | from 11-18 |
| 11-29 | try-xkcd-tanks | scheduled, cover | from 11-19 |
| 11-30 | try-monty-cups | scheduled, cover | from 11-20 |
| 12-01 | cost-ab-power | scheduled, cover | from 11-21 (also LinkedIn) |
| 12-02 | cost-holdout | scheduled, cover | from 11-22 (also LinkedIn) |

Extra, while «Sunrise on the Reaping» is in cinemas (a second short that day, 13:00 Lisbon): reel #21 movie-hunger-games → blog/hunger-games-game-theory. 11-28: YouTube scheduled with cover (copyright check passed), TikTok scheduled with cover, Instagram by hand (Dmytro).

Second extra on 12-01, 13:00 Lisbon: reel #22 movie-hunger-games-reaping (section 1, the reaping: insight with the answer, then «pick your family» in the article).

First long horizontal video, 12-03: long-hunger-games (the whole blog/hunger-games-game-theory article, 11 min) on YouTube https://www.youtube.com/watch?v=jXG1htIDBlo, English with a Ukrainian dub track (`node render.mjs long-hunger-games en --dub uk`), Ukrainian title, description with chapters and cover in Studio → Мови. One channel for both languages, no separate UA channel.

Second long video, 12-05: long-road-paradoxes (blog/road-paradoxes, 10:15) on YouTube https://www.youtube.com/watch?v=M0oLUODw4BE, English (Lowell) with a Ukrainian dub track (Maksym), library voices, not the clone; the descriptions say the voice is AI and the «AI used» box is ticked. Covers from `node thumb.mjs long-road-paradoxes`.

Third long video, 12-10: long-holiday-paradoxes (blog/holiday-paradoxes, 11:24) on YouTube https://www.youtube.com/watch?v=FATnOFl01Ic, English (Lowell) with a Ukrainian dub track (Maksym), library voices, «AI used» ticked, uk title, description with chapters and cover in Studio → Мови; card at the top of the article. The six holiday shorts (063I5fexhlk santa, UVqZYW4jMgk bill, OzdSH0RfIno dance, kW7NrGzYFCA queue, LhaoaIazzt4 lights, IuP44zmWKTI drive) have it as YouTube's related video.

ROAD SHORTS, leading to the long road video (each sets it as YouTube's related video, M0oLUODw4BE): road-next-lane, road-green-wave, road-ramp-lights. Puzzle format in the long video's colours, library voices (Lowell, Maksym dub), the road models of the long video drawn in the short (`visuals-road.mjs` via `visuals.mjs`); each asks one of the article's guesses, pauses, gives a hint and sends to the long video for the answer. Reels #34–36. YouTube, scheduled 12-07 with cover, the AI disclosure, the long road video as related video and a Ukrainian audio track (`--dub uk`, uk title and description from captions.json): [IFglKUIItz8](https://youtube.com/shorts/IFglKUIItz8) 12-18, [0HtJV1EDR3Y](https://youtube.com/shorts/0HtJV1EDR3Y) 12-19, [f6Em94Xdr8E](https://youtube.com/shorts/f6Em94Xdr8E) 12-20, 17:00 Lisbon. TikTok and Instagram: not yet.

HOLIDAY PARADOX, from blog/holiday-paradoxes (reels #23–28, one a day at 17:00 Lisbon: santa 12-07, bill 12-08, dance 12-09, queue 12-10, lights 12-16, drive 12-17; first planned for 12-05…12-10 with the voice clone, never uploaded, re-voiced 12-06 with the library voices, Lowell in English and Maksym on the Ukrainian dub track): holiday-santa, holiday-bill, holiday-dance, holiday-queue, holiday-lights, holiday-drive. Each asks one question of the article with real-life footage from Pexels and its own animated picture; the answers stay in the article. YouTube (scheduled, each with a Ukrainian audio track, title and description): santa 063I5fexhlk, bill UVqZYW4jMgk, dance OzdSH0RfIno, queue kW7NrGzYFCA, lights LhaoaIazzt4, drive IuP44zmWKTI. TikTok and Instagram: not yet.

PUZZLE, voiced by the podcast's library voices (Maksym in Ukrainian, Lowell in English; not the clone; descriptions say the voice is AI), reels #29–33, one a day 12-11…12-15, 17:00 Lisbon: potato-paradox, rope-around-earth, two-children, survivorship-bias, secretary-problem (queue #1, 2, 6, 7, 8). Each is a beats short in both languages (format `puzzle`, the page's own colour), with its signature picture from `visuals-puzzle.mjs`: hook → question → the page's options → 4 s pause → the page's hint → end card; the answers stay on the site. YouTube, scheduled 12-06 with cover and the AI disclosure: the English short plus a Ukrainian audio track (`node render.mjs <slug> en --dub uk`, Studio → Мови → Українська, with `uk_title`/`uk_desc` from captions.json; Shorts take extra audio tracks, no per-language cover): [6ng5W2COTlg](https://youtube.com/shorts/6ng5W2COTlg) 12-11, [okk7EH6Jesk](https://youtube.com/shorts/okk7EH6Jesk) 12-12, [mOSbvjBkhzk](https://youtube.com/shorts/mOSbvjBkhzk) 12-13, [amxxbNBEe5Y](https://youtube.com/shorts/amxxbNBEe5Y) 12-14, [DspzvQvKN9s](https://youtube.com/shorts/DspzvQvKN9s) 12-15. TikTok and Instagram: not yet.

FUNNY, BUT TRUE («Смішно, але правда», series `joke`; pitch in `jokes-pitch.html`, cartoon kit `style/cartoon.mjs`): a joke about mathematicians or statistics, then a business question, the answer on the page. Reel #37 joke-ford → flaw-of-averages, 12-21 17:00 Lisbon, library voices (Lowell, Maksym dub). YouTube: [GzLnfYq-304](https://youtube.com/shorts/GzLnfYq-304), out 12-23 with cover, AI disclosure and a Ukrainian audio track, title and description; it replaces the first version of 12-21 (b75RFiTp6aI, deleted at 13 views) after the scenes were redrawn. TikTok: [7721117001321549078](https://www.tiktok.com/@mathparadoxes/video/7721117001321549078), 12-21 13:00 Lisbon (moved off holiday-queue's 17:00; TikTok can't edit a scheduled post, so it was re-uploaded and the 17:00 copy deleted), with cover and the AI label. Telegram: [t.me/mathparadoxes/8](https://t.me/mathparadoxes/8), 12-21, the video replaced in place by the redrawn one on 12-23. TikTok keeps the first version. Instagram: by hand (Dmytro), caption `ig` in captions.json. Reel #38 joke-bomb → coin-streaks, 12-23 17:00 Lisbon, new wordless looping opening. YouTube: [JwtB7u09RCQ](https://youtube.com/shorts/JwtB7u09RCQ), scheduled with cover, AI disclosure and a Ukrainian audio track, title and description. Telegram: scheduled for 12-23 17:00 Lisbon with the Ukrainian video. TikTok: [7722280036103048470](https://www.tiktok.com/@mathparadoxes/video/7722280036103048470), 12-23 13:00 Lisbon (17:00 is holiday-drive's), with cover and the AI label.

Two shorts about one problem stay at least a week apart (birthday 11-15 / 11-28, Monty Hall 11-15 / 11-21 / 11-30, tanks 11-18 / 11-29).

## Captions (English)

No answer anywhere: the title and description ask, the site answers. No emoji. The page link goes in the YouTube description (not clickable in Shorts, still read) and in the TikTok caption as text.

| Short | YouTube title | TikTok caption |
|---|---|---|
| monty-hall | The Monty Hall problem: would you switch? #shorts | Stay, switch, or no difference? Write your answer, then check it: mathparadoxes.com/monty-hall #math #probability #montyhall #puzzle |
| birthday | How many people until two share a birthday? #shorts | 23, 57, 183 or 253? Write your guess, then check it: mathparadoxes.com/birthday #math #probability #birthdayparadox #puzzle |
| hundred-prisoners | The 100 prisoners problem: what are the odds? #shorts | 100 prisoners, 100 boxes, 50 tries each. Almost zero, or better? Guess, then check: mathparadoxes.com/hundred-prisoners #math #probability #puzzle #riddle |
| duckweed-lake | One plant covers a lake in 30 days. Two plants? #shorts | One plant covers the lake in 30 days. How long for two? Guess, then check: mathparadoxes.com/duckweed-lake #math #puzzle #exponential #riddle |
| simpson-paradox | 78% or 83%: which treatment would you choose? #shorts | 78% or 83%, or not enough data? Pick one, then check: mathparadoxes.com/simpson-paradox #math #statistics #simpsonsparadox #data |

YouTube description: the question in one or two sentences, "Pause, guess, and write your answer in the comments.", then "Play it, simulate it and see why: https://mathparadoxes.com/<slug>", then 4–5 hashtags.

## Bomb-style shorts in the other series (reels #39–42, 27–30.12)

One queue with the three scripts from another session (glass bridge, phantom jam, partner): `next-shorts.md`.

`loop-*.mjs` + `visuals-loop.mjs`: the structure of «Own bomb» (an opening gag of its own from `hooks.mjs`, a complete joke, a true case, the page's question with a 4 s pause, loop ending) carried to other series, plus one new beat: after the pause a rule the viewer keeps even without visiting the site. Voiced with Eleven v4 (Lowell, Maksym). YouTube and Telegram 17:00 Lisbon, TikTok 13:00 (17:00 is taken through 12-31); YouTube has the English video with a Ukrainian audio track, title and description, Telegram the Ukrainian picture. Instagram by hand (Dmytro), caption `ig` in `captions.json`.

| Reel | Date | YouTube | TikTok |
|---|---|---|---|
| #39 loop-bus | 12-27 | [_NakT6McNAo](https://youtube.com/shorts/_NakT6McNAo) | 7723603015998934274 |
| #40 loop-nail | 12-28 | [WHqIcrBNjJ4](https://youtube.com/shorts/WHqIcrBNjJ4) | 7723603393691929878 |
| #41 loop-move | 12-29 | [E9nzETQZRGI](https://youtube.com/shorts/E9nzETQZRGI) | 7723603729815063830 |
| #42 loop-archer | 12-30 | [Xwjg3W9PDyM](https://youtube.com/shorts/Xwjg3W9PDyM) | 7723604089442979094 |

| Short | Series | Joke | True case | Page |
|---|---|---|---|---|
| loop-archer | story | paints the target around the arrow | dead salmon in a scanner, Ig Nobel 2012 | multiple-testing |
| loop-nail | word | a bonus per nail, then by weight | Hanoi 1902, 20,114 rat tails in a day | glossary/goodhart-law |
| loop-move | cost | accidents happen near home, so he moves | People v. Collins, «1 in 12 million», reversed 1968 | prosecutors-fallacy |
| loop-bus | try | the bus comes when you go for coffee | gaps of 2, 3 and 25 min average 10 | inspection-paradox |

## Glass bridge (reel #43)

`loop-bridge.mjs` + `visuals-bridge.mjs`, hook `bridge` in `hooks.mjs`: our own drawing of the Squid Game bridge, no footage; model and numbers of blog/squid-game-game-theory. Lowell and Maksym, Eleven v4. All scheduled for 2027-01-02, Lisbon time: TikTok 13:00 ([7725820178105224470](https://www.tiktok.com/@mathparadoxes/video/7725820178105224470)), YouTube 17:00 ([cUcEG5QdhVU](https://youtube.com/shorts/cUcEG5QdhVU), Ukrainian audio track, title and description), Telegram 17:00 (Ukrainian picture). Instagram by hand (Dmytro), caption `ig` in `captions.json`. «Partner» (also Squid Game) not before 2027-01-09.

The schedulers of YouTube, TikTok and Telegram use the computer's own time zone: check it before typing a Lisbon time.

## Test: the full story instead of the teaser (from reel #44)

Dmytro, 2027-01-01: the teasers bring no visits to the site, so let a short give the whole story. `loop-jam.mjs` is the first: question, 4 s pause, the answer, why, a real test, then one concrete tip and the channel's name aloud («This is Math Paradoxes»), with no «and next time…» teaser; the site is offered as «take the wheel yourself». Baseline on 2027-01-01: YouTube 10 subscribers, shorts watched by 35.6% (28 days); TikTok 0 followers, 3.3K views in 7 days; no visits to the site from the channels seen on 2026-12-24…31. Compare followers and average view % after several full-story shorts, not after one.

Reel #44 loop-jam («A jam with no cause», → phantom-traffic-jam; `visuals-jam.mjs`, hook `windscreen`): the ring and the calm driver run on the page's model (`node visuals-jam.mjs` prints 13 → 29 km/h). Scheduled for 2027-01-03, Lisbon time: TikTok 13:00 ([7725829971012242710](https://www.tiktok.com/@mathparadoxes/video/7725829971012242710)), YouTube 17:00 ([jEE_OhLjWdM](https://youtube.com/shorts/jEE_OhLjWdM), Ukrainian audio track, title and description), Telegram 17:00. Instagram by hand (Dmytro).
