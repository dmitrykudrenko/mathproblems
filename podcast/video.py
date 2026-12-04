#!/usr/bin/env python3
"""The podcast on YouTube: one video per episode, English audio as the original track and Ukrainian as an added
track (Studio → Languages → Ukrainian → Audio). The picture is a still in the site's look: the problem's tint,
its title and question in English (the primary language), its visual from tools/og.py on a card, the podcast mark
(three doors over a waveform) and the episode number. Never the answer.

Usage:  python3 podcast/video.py <page> [...]     → podcast/out/yt/<NNN>-<page>.{png,jpg,mp4} + <NNN>-<page>-uk.m4a
The mp4 carries the English episode; the Ukrainian file is padded to the same length (YouTube wants the added
track to match the video). Audio is AAC 96 kbps: speech loses nothing and each file stays under 10 MB. macOS: the still is drawn as SVG and rendered with Quick Look, like tools/og.py.
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import og  # noqa: E402

OUT = ROOT / "podcast" / "out" / "yt"
EPISODES = json.loads((ROOT / "podcast" / "episodes.json").read_text(encoding="utf-8"))
# the final mixes; Monty Hall was rendered under its voice-test names
MIX = {("monty-hall", "en"): "monty-hall-en-lowell-full.mp3", ("monty-hall", "uk"): "monty-hall-uk-maksym-full.mp3"}


def mark(x, y, k):
    """The podcast mark: the brand's three doors (third one magenta) over a short waveform."""
    door = lambda x0: f"M{x + x0 * k} {y + 76 * k}V{y + 31 * k}A{14 * k} {14 * k} 0 0 1 {x + (x0 + 28) * k} {y + 31 * k}V{y + 76 * k}"
    out = [f'<path d="{door(3)}" fill="none" stroke="{og.INK}" stroke-width="{6 * k}"/>',
           f'<path d="{door(43)}" fill="none" stroke="{og.INK}" stroke-width="{6 * k}"/>',
           f'<path d="{door(83)}Z" fill="{og.SIGNAL}" stroke="{og.SIGNAL}" stroke-width="{6 * k}" stroke-linejoin="round"/>']
    amp = [.35, .6, .45, .9, .55, .3, .75, 1, .5, .4, .8, .6, .35, .7, .95, .5, .3, .65, .85, .45, .6, .3]
    bw = 114 * k / len(amp)
    for i, a in enumerate(amp):
        h = max(5 * k, a * 14 * k)
        col = og.SIGNAL if i * bw > 80 * k else og.INK
        out.append(f'<rect x="{x + i * bw + bw * .2:.1f}" y="{y + 92 * k - h / 2:.1f}" width="{bw * .6:.1f}" height="{h:.1f}" rx="{bw * .3:.1f}" fill="{col}"/>')
    return "".join(out)


def headphones(cx, cy, k):
    """A white headphones icon centred at (cx, cy)."""
    return (f'<g transform="translate({cx},{cy}) scale({k})" fill="#fff">'
            '<path d="M-30 10A30 30 0 0 1 30 10" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'
            '<rect x="-38" y="4" width="18" height="30" rx="7"/><rect x="20" y="4" width="18" height="30" rx="7"/></g>')


def wave(x, cy, w, h):
    """A full-width waveform band, ink with a magenta stretch: two voices talking."""
    n, out = 96, []
    bw = w / n
    for i in range(n):
        a = .25 + .75 * abs(((i * 37) % 23) / 22 - .5) * 2 * (.6 + .4 * ((i * 13) % 7) / 6)
        hh = max(10, a * h)
        col = og.SIGNAL if 58 <= i < 74 else og.INK
        out.append(f'<rect x="{x + i * bw + bw * .22:.1f}" y="{cy - hh / 2:.1f}" width="{bw * .56:.1f}" height="{hh:.1f}" rx="{bw * .28:.1f}" fill="{col}"/>')
    return "".join(out)


SUBSCRIBE = ('<rect x="410" y="925" width="1100" height="130" rx="65" fill="#141A30"/>'
             '<text x="960" y="1010" text-anchor="middle" font-family="{font}" font-weight="800" font-size="58" fill="#fff">'
             'LIKE IT? <tspan fill="{signal}">SUBSCRIBE</tspan> FOR MORE</text>')
SUB_AT, SUB_FOR = 0.5, 12  # the plaque shows from the middle of the episode for 12 seconds


def still_svg(page, n, ask=False, lang="en"):
    """1920x1080, drawn on a 1920x1920 canvas (Quick Look renders squares) and cropped to the middle band."""
    lines, sub = og.TEXT[page][lang]
    tint = og.TINT[page]
    big = min(150, int(880 / (max(len(l) for l in lines) * 0.66)))
    p = [f'<rect width="1920" height="1080" fill="{tint}"/>', og.dots(0, 0, 1920, 1080),
         f'<rect x="1080" y="70" width="760" height="800" rx="56" fill="#fff"/>',
         # the og card (x 700..1160, y 40..590) scaled into the white card
         f'<g transform="translate({1080 + 380 - 930 * 1.45},{70 + 400 - 315 * 1.45}) scale(1.45)">{og.panel(page, lang)}</g>',
         # what it is, loud: a magenta pill with headphones, PODCAST and the episode number
         f'<rect x="110" y="80" width="{620 + 44 * len(str(n))}" height="128" rx="64" fill="{og.SIGNAL}"/>',
         headphones(192, 144, 1.25),
         f'<text x="262" y="166" font-family="{og.FONT}" font-weight="800" font-size="64" letter-spacing="1" fill="#fff">{"PODCAST" if lang == "en" else "ПОДКАСТ"} · #{n}</text>',
         f'<g>{mark(114, 236, .62)}</g>',
         f'<text x="200" y="290" font-family="{og.FONT}" font-weight="800" font-size="34" fill="{og.INK}">{"MATH PARADOXES" if lang == "en" else "МАТЕМАТИЧНІ ПАРАДОКСИ"}</text>',
         wave(0, 990, 1920, 150)]
    y0 = 560 - (len(lines) - 1) * (big + 8) // 2
    for i, l in enumerate(lines):
        p.append(f'<text x="110" y="{y0 + i * (big + 8)}" font-family="{og.FONT}" font-weight="800" font-size="{big}" letter-spacing="-3" fill="{og.INK}">{l}</text>')
    p.append(f'<text x="114" y="{y0 + len(lines) * (big + 8) + 40}" font-family="{og.FONT}" font-weight="500" font-size="{min(54, int(900 / (len(sub) * 0.55)))}" fill="{og.MUTED}">{sub}</text>')
    if ask:  # mid-episode: an ink plaque over the waveform asks to subscribe
        p.append(SUBSCRIBE.format(font=og.FONT, signal=og.SIGNAL))
    body = "".join(p)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1920" viewBox="0 0 1920 1920">'
            f'<rect width="1920" height="1920" fill="{tint}"/><g transform="translate(0,420)">{body}</g></svg>')


YT = {"en": ("{t}\n\nTwo hosts talk through a puzzle your gut gets confidently wrong. Play it yourself and check the answer: "
              "https://mathparadoxes.com/{page}/\n\nAlso in Ukrainian: Settings → Audio track → Ukrainian.\n\n"
              "Subscribe for more paradoxes: https://www.youtube.com/@mathparadoxes?sub_confirmation=1\n\n"
              "The hosts' voices are AI-generated; scripts and maths are checked by Dmytro Kudrenko.\n\n#podcast #math #paradox"),
      "uk": ("{t}\n\nДвоє ведучих розбирають задачу, де інтуїція впевнено помиляється. Зіграйте її самі й перевірте відповідь: "
              "https://mathparadoxes.com/uk/{page}/\n\nУкраїнська доріжка: Налаштування → Звукова доріжка → українська.\n\n"
              "Підписуйтесь, щоб не пропустити нові парадокси: https://www.youtube.com/@mathparadoxes?sub_confirmation=1\n\n"
              "Голоси ведучих згенеровано штучним інтелектом, сценарії й математику перевіряє Дмитро Кудренко.\n\n#подкаст #математика #парадокс")}


def youtube_text(x):
    """Title and description per language for YouTube: English the default, Ukrainian the translation. They ask, never answer."""
    return {l: {"title": f"{x[l]['title']} | Podcast #{x['n']}" if l == "en" else f"{x[l]['title']} | Подкаст #{x['n']}",
                "description": YT[l].format(t=x[l]["title"], page=x["page"])} for l in ("en", "uk")}


def run(*cmd):
    subprocess.run(cmd, check=True, capture_output=True)


def seconds(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)],
                                check=True, capture_output=True, text=True).stdout)


def make(page):
    x = next(e for e in EPISODES["episodes"] if e["page"] == page)
    n, name = x["n"], f"{x['n']:03d}-{page}"
    OUT.mkdir(parents=True, exist_ok=True)
    png, ask = OUT / f"{name}.png", OUT / f"{name}-subscribe.png"
    with tempfile.TemporaryDirectory() as tmp:
        for out, flag in ((png, False), (ask, True)):
            src = Path(tmp) / f"{out.stem}.svg"
            src.write_text(still_svg(page, n, flag), encoding="utf-8")
            run("qlmanage", "-t", "-s", "1920", "-o", tmp, str(src))
            run("sips", "--cropToHeightWidth", "1080", "1920", str(src) + ".png", "--out", str(out))
        # the Ukrainian thumbnail, for Studio → Languages → Ukrainian → Thumbnail
        src = Path(tmp) / f"{name}-uk.svg"
        src.write_text(still_svg(page, n, lang="uk"), encoding="utf-8")
        run("qlmanage", "-t", "-s", "1920", "-o", tmp, str(src))
        run("sips", "--cropToHeightWidth", "1080", "1920", str(src) + ".png", "--out", str(OUT / f"{name}-uk.png"))
    for suffix in ("", "-uk"):
        run("sips", "-s", "format", "jpeg", "-s", "formatOptions", "90", "-Z", "1280", str(OUT / f"{name}{suffix}.png"),
            "--out", str(OUT / f"{name}{suffix}.jpg"))
    audio = {l: ROOT / "podcast" / "out" / MIX.get((page, l), f"{page}-{l}.mp3") for l in ("en", "uk")}
    length = max(seconds(a) for a in audio.values()) + 1.0
    t0 = round(length * SUB_AT)
    # English is the video's own track; both are padded with silence to one length.
    # The subscribe still replaces the plain one for SUB_FOR seconds in the middle.
    run("ffmpeg", "-y", "-loop", "1", "-framerate", "1", "-i", str(png), "-loop", "1", "-framerate", "1", "-i", str(ask),
        "-i", str(audio["en"]), "-filter_complex", f"[0][1]overlay=enable='between(t,{t0},{t0 + SUB_FOR - 1})'[v]",
        "-map", "[v]", "-map", "2:a", "-af", "apad", "-t", f"{length:.2f}", "-c:v", "libx264", "-tune", "stillimage",
        "-pix_fmt", "yuv420p", "-r", "1", "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", str(OUT / f"{name}.mp4"))
    run("ffmpeg", "-y", "-i", str(audio["uk"]), "-af", "apad", "-t", f"{length:.2f}", "-c:a", "aac", "-b:a", "96k",
        str(OUT / f"{name}-uk.m4a"))
    (OUT / f"{name}.json").write_text(json.dumps(youtube_text(x), ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{name}: {length:.0f} s, en {seconds(audio['en']):.0f} s, uk {seconds(audio['uk']):.0f} s")


if __name__ == "__main__":
    for page in sys.argv[1:] or [e["page"] for e in EPISODES["episodes"]]:
        make(page)
