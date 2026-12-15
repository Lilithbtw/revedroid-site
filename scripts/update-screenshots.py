#!/usr/bin/env python3
"""Copy the app's screenshots into the site as WebP.

Usage: python3 scripts/update-screenshots.py ../revedroid/docs/screenshots
Needs Pillow (pip install pillow).
"""
import pathlib
import sys

from PIL import Image

if len(sys.argv) != 2:
    sys.exit(__doc__)

source = pathlib.Path(sys.argv[1])
target = pathlib.Path(__file__).resolve().parent.parent / "public" / "images"
target.mkdir(parents=True, exist_ok=True)

for png in sorted(source.glob("*.png")):
    out = target / f"{png.stem}.webp"
    Image.open(png).convert("RGB").save(out, "WEBP", quality=84, method=6)
    print(f"{png.name} -> {out.relative_to(target.parent.parent)} ({out.stat().st_size // 1024} KB)")
