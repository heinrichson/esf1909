#!/usr/bin/env python3
"""Import photos into the gallery.

Usage: python3 -I scripts/import_gallery.py <folder with esf_YYYY-MM-DD_HHMM_<id>.jpg files>

For each photo it writes
  site/img/galleri/full/<id>.jpg    (longest side max 1600 px, never enlarged)
  site/img/galleri/thumbs/<id>.jpg  (longest side max 640 px)
and updates site/img/galleri/galleri.json (newest first). Existing captions ("tekst") are kept,
and photos already imported are skipped, so it can be re-run when new photos arrive.
Uses macOS `sips`.
"""
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "site" / "img" / "galleri"
NAME = re.compile(r"^esf_(\d{4}-\d{2}-\d{2})_(\d{2})(\d{2})_(\d+)\.jpe?g$", re.I)


def sips_resize(src: Path, dst: Path, max_side: int) -> None:
    """Shrink to max_side on the longest side. Never enlarges: smaller originals are copied as-is."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    if max(size_of(src)) <= max_side:
        shutil.copyfile(src, dst)
        return
    subprocess.run(
        ["sips", "-Z", str(max_side), "-s", "format", "jpeg", "-s", "formatOptions", "low", str(src), "--out", str(dst)],
        check=True, capture_output=True,
    )


def size_of(path: Path) -> tuple[int, int]:
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)], check=True, capture_output=True, text=True).stdout
    w = int(re.search(r"pixelWidth: (\d+)", out).group(1))
    h = int(re.search(r"pixelHeight: (\d+)", out).group(1))
    return w, h


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src_dir = Path(sys.argv[1]).expanduser()
    manifest_path = OUT / "galleri.json"
    existing = {p["id"]: p for p in json.loads(manifest_path.read_text())} if manifest_path.exists() else {}

    added = 0
    for src in sorted(src_dir.iterdir()):
        m = NAME.match(src.name)
        if not m:
            continue
        date, hh, mm, pid = m.groups()
        full, thumb = OUT / "full" / f"{pid}.jpg", OUT / "thumbs" / f"{pid}.jpg"
        if pid in existing and full.exists() and thumb.exists():
            continue
        sips_resize(src, full, 1600)
        sips_resize(src, thumb, 640)
        w, h = size_of(full)
        existing[pid] = {"id": pid, "dato": f"{date}T{hh}:{mm}", "w": w, "h": h, "tekst": existing.get(pid, {}).get("tekst", "")}
        added += 1
        print(f"+ {pid}  {date} {hh}:{mm}  {w}x{h}")

    photos = sorted(existing.values(), key=lambda p: (p["dato"], p["id"]), reverse=True)
    manifest_path.write_text(json.dumps(photos, ensure_ascii=False, indent=1) + "\n")
    print(f"{added} new, {len(photos)} total -> {manifest_path.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
