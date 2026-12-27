#!/usr/bin/env python3
# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0
"""Makes the game's small pictures out of the large ones in art/: python3 -I tools/shrink.py

The advisors become 96 pixels square, and the coins are cut out, heads and tails, at 88. Few colors and no blur, so
that they look like the rest of the city.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "content/art"


def pixels(image, size, colors):
    small = image.resize((size, size), Image.Resampling.LANCZOS).filter(ImageFilter.UnsharpMask(0.8, 90, 2))
    return small.quantize(colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")


def advisors():
    (OUT / "advisors").mkdir(parents=True, exist_ok=True)
    for path in sorted((ROOT / "art/portraits").glob("*.jpg")):
        pixels(Image.open(path).convert("RGB"), 96, 40).quantize(48).save(OUT / "advisors" / f"{path.stem}.png", optimize=True)


def coins():
    (OUT / "coins").mkdir(parents=True, exist_ok=True)
    for path in sorted((ROOT / "art/coins").glob("*.jpg")):
        image = Image.open(path).convert("RGB")
        half = image.width // 2
        for name, left in (("heads", 0), ("tails", half)):
            side = image.crop((left, 0, left + half, image.height))
            # The coin is whatever isn't the white that it was painted on.
            ink = np.asarray(side.convert("L")) < 225
            rows, columns = np.where(ink.sum(1) > 12)[0], np.where(ink.sum(0) > 12)[0]
            box = (columns[0], rows[0], columns[-1] + 1, rows[-1] + 1)
            coin = pixels(side.crop(box), 88, 48).convert("RGBA")
            mask = Image.new("L", (88 * 4, 88 * 4), 0)
            ImageDraw.Draw(mask).ellipse((2, 2, 88 * 4 - 3, 88 * 4 - 3), fill=255)
            coin.putalpha(mask.resize((88, 88), Image.Resampling.BOX).point(lambda one: 255 if one > 127 else 0))
            coin.quantize(64).save(OUT / "coins" / f"{path.stem}-{name}.png", optimize=True)


advisors()
coins()
print(sum(path.stat().st_size for path in OUT.rglob("*.png")) // 1024, "KB")
