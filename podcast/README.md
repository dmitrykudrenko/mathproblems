# Podcast

Two shows, one per language, made from code like the shorts: a script per episode, voices from ElevenLabs, the
site builds the feeds and the players. Two hosts talk a puzzle through: one sets it and knows the stories, the
other answers from the gut, both slip once and get corrected, they laugh. Easy to follow at the wheel; the
answer is said aloud, so on the site the player sits after the guess.

| | English | Ukrainian |
|---|---|---|
| Show | Math Paradoxes | Математичні парадокси |
| Host who sets the puzzle | ALEX, library voice Lowell | МАКСИМ, library voice Maksym |
| Host who answers | OLIA, stock voice Jessica (to be replaced) | ОЛЯ, stock voice Jessica (to be replaced) |
| Feed | `podcast.xml` | `uk/podcast.xml` |
| Page | `/podcast/` | `/uk/podcast/` |

The show descriptions say the voices are AI-generated. Dmytro's own clone (`ДМИТРО` / `DMYTRO`) still works in
scripts, but the shows use library voices.

## Files

- `<slug>.<lang>.md`: the script. A header (hosts, goal, format), `---`, then one line per reply, `NAME: text`.
  Emotions in brackets (`[сміється]`, `[laughs]`, `[пауза]`) become ElevenLabs v3 audio tags; numbers in words; no
  web address spoken («посилання в описі»).
- `render.mjs`: `node podcast/render.mjs <slug> <lang>` voices the script with the text-to-dialogue API (eleven_v3)
  into `out/<slug>-<lang>.mp3`, chunk by chunk, cached in `out/cache/` (a changed line costs one chunk). Voice
  tests: `VOICE_A` / `VOICE_B` swap the answering / setting host, `LINES=10` renders the opening only, `NAME=x`
  writes `out/<slug>-<lang>-x.mp3` so nothing is overwritten, `ACCENT='[American accent]'` tags the setting host.
- `episodes.json`: the episode list. One number per episode for both languages, never renumbered; `page` is a
  problem slug or `blog/<slug>`; titles ask, never answer, like `share`. A language goes live when it has a
  date (today or earlier), `file`, `bytes` and `seconds`.
- `publish.py`: `python3 podcast/publish.py <page> <lang> <mp3> --date YYYY-MM-DD` tags the mp3, uploads it to
  the R2 bucket `mathparadoxes-media` (served at `media.mathparadoxes.com`) and fills the language's entry in
  `episodes.json`. `--dry` only tags and measures.
- `video.py`: `python3 podcast/video.py [<page> ...]` makes the YouTube upload in `out/yt/`:
  - `<NNN>-<page>.mp4`: English audio over a still in the site's look (tint, title, question, the og.py visual, a
    magenta «PODCAST · #N» pill, a waveform; never the answer), with a «subscribe» plaque for 12 s mid-episode;
  - `-uk.m4a`: the Ukrainian track, padded to the video's length;
  - `.jpg` / `-uk.jpg`: the thumbnails;
  - `.json`: the titles and descriptions.

  Audio is AAC 96 kbps, so every file stays under 10 MB. macOS only (Quick Look).
- `out/`: renders (git-ignored).

## What the build does (`build.py` «Podcast»)

- A problem with a live episode gets the player between round 3 and round 4 (inside `.sp-rounds`, so after the
  answer); a blog post gets it above the article. Native `<audio>`, `preload="none"`, resumes where the listener
  stopped, names the episode on the lock screen, links to the platforms and to all episodes.
- `/podcast/`: every live episode from #1, a topic select (the problem's `topics`), one player bar that goes on
  to the next shown episode: the site's own playlist.
- RSS with the iTunes tags for Spotify, Apple Podcasts and YouTube; item descriptions carry the page's `share`
  question and its link, never the answer. Covers: `podcast/cover-<lang>.png` (3000×3000, drawn by
  `node podcast/cover.mjs`: the brand's three doors over a waveform; needs `cd video && npm ci` once). `owner_email` in `episodes.json` goes into `<itunes:owner>` (Apple and Spotify send the
  verification code there).
- The stats worker counts `mp-podcast` with keys `<lang>.<n>.play`, `.half`, `.end`.
- No live episode: no page, no feed, no player.

Local check with real audio: build to another folder with a copy of `episodes.json` that has the test entries,
and serve the mp3s next to it:

```bash
python3 build.py --out /tmp/site --base-url http://localhost:8765/ --podcast-json /tmp/episodes-test.json --podcast-media http://localhost:8765/media/
```

## New episode

1. Pick the page (README order: famous problems first, then pop-culture blog posts, then courses as seasons).
2. Write `<slug>.uk.md` and `<slug>.en.md` from the page: hook → the puzzle → «decide now, three, two, one» →
   the answering host takes the intuitive answer → the easiest explanation (scale it up, group the doors…) →
   the answering host convinces themselves → the setting host slips once and is caught → a real study or story
   from the page → a four-point recap → «the link is in the description». 8–10 minutes. Facts only from the page
   and its sources; verify every number like a page (Python). No first-person stories of Dmytro's.
3. Add the episode to `episodes.json` (next number, page, both titles as questions).
4. Render both languages; Dmytro listens (Ukrainian stress, jokes, pace).
5. `publish.py` per language with the release date, `python3 build.py`, `python3 tools/check.py`, commit
   `docs/` with `episodes.json`.
6. YouTube: one video per episode, English the original and Ukrainian an added audio track.
   1. Run `python3 podcast/video.py <page>`.
   2. Upload the mp4 with the English texts from the `.json` and the `.jpg`. Add it to the playlist
      «Math Paradoxes Podcast» (`links.youtube` of the show). Set it as not made for kids, with altered or
      synthetic content: yes.
   3. Studio → Languages → Ukrainian: add the title and description, the `-uk.m4a` track and the `-uk.jpg`
      thumbnail.
   4. Put the watch link in the episode's `links.youtube` (both languages).

## One-time setup (Dmytro)

1. Cloudflare dashboard → R2 → enable; then `npx wrangler login` again so the token has R2 access. Create the
   bucket `mathparadoxes-media` and connect the custom domain `media.mathparadoxes.com` (R2 → bucket → Settings →
   Custom domains).
2. `owner_email` in `episodes.json`: a project address for the podcast directories (not a personal one).
3. After the first episode is live: submit `https://mathparadoxes.com/podcast.xml` and
   `https://mathparadoxes.com/uk/podcast.xml` in Spotify for Creators, Apple Podcasts Connect and YouTube Studio
   (Content → Podcasts), then put the show links in `episodes.json` → `links`.
