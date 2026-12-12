#!/usr/bin/env python3
"""BloxABC 웹사이트 영상 목록 동기화.

Bloxabc-studio 저장소의 episodes/queue.json 에서 링크가 기록된 편을 읽어
assets/js/videos-data.js 에 추가·갱신합니다. 이미 있는 편(예: 큐에서 빠진 초기 편)은 그대로 둡니다.

    python3 tools/sync_videos.py --queue ../bloxabc-studio/episodes/queue.json

- 외부 네트워크를 쓰지 않습니다. 파일만 읽고 씁니다.
- 공개 시각(published)이 지나지 않은 편은 사이트가 화면에 보여 주지 않으므로, 예약 업로드 링크를 미리 넣어도 됩니다.
- 바뀐 것이 없으면 파일을 다시 쓰지 않습니다.
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "js" / "videos-data.js"
PREFIX = "window.BLOX_VIDEOS = "
HEADER = (
    "/* BloxABC 영상 목록 — tools/sync_videos.py 가 관리합니다. 손으로 고칠 때도 JSON 형식을 지켜 주세요.\n"
    "   published 시각(KST)이 지난 편만 사이트에 보입니다. */\n"
)

YT_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")
YT_URL = re.compile(r"(?:shorts/|watch\?v=|youtu\.be/|embed/)([A-Za-z0-9_-]{11})")
EMOJI = re.compile(
    "[\U0001F300-\U0001FAFF☀-➿⬀-⯿\U0001F000-\U0001F2FF]"
)


def youtube_id(value):
    if not value:
        return None
    value = str(value).strip()
    if YT_ID.match(value):
        return value
    m = YT_URL.search(value)
    return m.group(1) if m else None


def tiktok_url(value):
    if not value:
        return None
    value = str(value).strip()
    if value.isdigit():
        return "https://www.tiktok.com/@bloxabc_kids/video/" + value
    return value if value.startswith("https://www.tiktok.com/") else None


def instagram_url(value):
    if not value:
        return None
    value = str(value).strip()
    return value if value.startswith("https://www.instagram.com/") else None


def parse_title(raw, series):
    """'D E F Phonics Egg! 🥚 Phonics #2 | BloxABC #shorts' -> 표시용 필드."""
    parts = [p.strip() for p in str(raw).split("|")]
    parts = [p for p in parts if p and "bloxabc" not in p.lower()]
    first = parts[0] if parts else str(raw).strip()

    badge = ""
    for p in reversed(parts):
        m = re.search(r"([A-Za-z0-9'’ .-]*#\d+)\s*$", p)
        if m:
            badge = m.group(1).strip()
            break

    emoji_m = EMOJI.search(first)
    emoji = emoji_m.group(0) if emoji_m else ""
    headline = first[: emoji_m.start()].strip() if emoji_m else first
    if badge and headline.endswith(badge):
        headline = headline[: -len(badge)].strip()
    headline = headline or first

    poster = headline
    if series:
        pat = re.compile(re.escape(series) + r"[!?.]*\s*$", re.IGNORECASE)
        cut = pat.sub("", headline).strip()
        if cut:
            poster = cut
    return {"title": headline, "badge": badge, "emoji": emoji, "poster": poster}


def load_existing():
    if not OUT.exists():
        return []
    text = OUT.read_text(encoding="utf-8")
    start = text.index(PREFIX) + len(PREFIX)
    body = text[start:].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def render(videos):
    return HEADER + PREFIX + json.dumps(videos, ensure_ascii=False, indent=2) + ";\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--queue", required=True, help="Bloxabc-studio/episodes/queue.json 경로")
    args = ap.parse_args()

    queue = json.loads(Path(args.queue).read_text(encoding="utf-8"))
    episodes = queue.get("episodes", queue if isinstance(queue, list) else [])

    videos = load_existing()
    by_id = {v["id"]: v for v in videos}
    added, updated = [], []

    for ep in episodes:
        links = ep.get("links") or {}
        yt = youtube_id(links.get("youtube"))
        if not yt or not ep.get("date"):
            continue
        slot = ((ep.get("platforms") or {}).get("youtube") or "00:00").strip()
        if not re.match(r"^\d{2}:\d{2}$", slot):
            slot = "00:00"
        rec = {"id": ep["id"], "series": ep.get("series", "")}
        rec.update(parse_title(ep.get("title", ""), rec["series"]))
        rec["published"] = "%sT%s:00+09:00" % (ep["date"], slot)
        rec["youtube"] = yt
        tt = tiktok_url(links.get("tiktok"))
        ig = instagram_url(links.get("instagram"))
        if tt:
            rec["tiktok"] = tt
        if ig:
            rec["instagram"] = ig

        old = by_id.get(rec["id"])
        if old is None:
            by_id[rec["id"]] = rec
            added.append(rec["id"])
        else:
            merged = dict(old)
            merged.update(rec)
            if merged != old:
                by_id[rec["id"]] = merged
                updated.append(rec["id"])

    result = sorted(by_id.values(), key=lambda v: (v["published"], v["id"]), reverse=True)
    new_text = render(result)
    old_text = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
    if new_text != old_text:
        OUT.write_text(new_text, encoding="utf-8")
    print("videos: %d · added: %s · updated: %s" % (
        len(result), ", ".join(added) or "-", ", ".join(updated) or "-"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
