#!/usr/bin/env python3
"""Publish one episode in one language: tag the mp3, upload it to the media bucket (Cloudflare R2, served at
episodes.json "media") and fill its entry in episodes.json (file, bytes, seconds, date). Then build and commit.

    python3 podcast/publish.py monty-hall uk podcast/out/monty-hall-uk-maksym-full.mp3 --date 2026-12-08
    python3 podcast/publish.py blog/squid-game-game-theory en podcast/out/…mp3 --date …   # a blog episode
    … --dry   tags and measures the file into podcast/out/publish/ without uploading or touching episodes.json

The episode must already be listed in episodes.json (number, page, titles). Uploading needs wrangler logged in
with R2 write access (README «Podcast»)."""
import argparse
import json
import re
import subprocess
from datetime import date
from pathlib import Path

HERE = Path(__file__).parent
EPISODES = HERE / "episodes.json"
BUCKET = "mathparadoxes-media"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("page")
    ap.add_argument("lang", choices=("uk", "en"))
    ap.add_argument("mp3")
    ap.add_argument("--date", default=date.today().isoformat(), help="release date, YYYY-MM-DD (default today)")
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", a.date):
        raise SystemExit("--date must be YYYY-MM-DD")
    data = json.loads(EPISODES.read_text(encoding="utf-8"))
    ep = next((x for x in data["episodes"] if x["page"] == a.page), None)
    if not ep:
        raise SystemExit(f"{a.page} is not in podcast/episodes.json: add the episode (number, page, titles) first")
    show, e = data["show"][a.lang], ep[a.lang]
    name = f"{a.lang}/{ep['n']:03d}-{a.page.replace('/', '-')}.mp3"
    out = HERE / "out" / "publish" / name
    out.parent.mkdir(parents=True, exist_ok=True)
    # tags for players that show them; the audio itself is copied as it is
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.mp3, "-map", "0:a", "-c", "copy",
                    "-id3v2_version", "3", "-metadata", f"title={e['title']}", "-metadata", f"artist={show['title']}",
                    "-metadata", f"album={show['title']}", "-metadata", f"track={ep['n']}", "-metadata", "genre=Podcast",
                    "-metadata", f"date={a.date[:4]}", str(out)], check=True)
    seconds = round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                          str(out)], check=True, capture_output=True, text=True).stdout))
    size = out.stat().st_size
    print(f"{name}: {size} bytes, {seconds} s")
    if a.dry:
        return
    subprocess.run(["npx", "--no-install", "wrangler", "r2", "object", "put", f"{BUCKET}/{name}", "--file", str(out),
                    "--content-type", "audio/mpeg", "--cache-control", "public, max-age=31536000", "--remote"],
                   check=True, cwd=HERE.parent / "stats")
    e.update(file=name, bytes=size, seconds=seconds, date=a.date)
    EPISODES.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"#{ep['n']} {a.lang} live from {a.date}: {data['media']}{name}")


if __name__ == "__main__":
    main()
