"""Draws every picture into src/assets/art. See art/README.md.

    python art/draw.py            everything that is missing
    python art/draw.py --all      everything again
    python art/draw.py cup sun-dawn
"""
import sys
from multiprocessing import Pool
from pathlib import Path

from PIL import Image

import pictures
import world

OUT = Path(__file__).parent.parent / "src" / "assets" / "art"


def draw(name):
    pixels = pictures.draw(name) if name in pictures.PICTURES else world.WORLD[name]()
    image = Image.fromarray(pixels)
    if name in pictures.PICTURES:
        image = image.resize((560, 560), Image.LANCZOS)
    if name == "logo":
        icon = Image.new("RGBA", (432, 432))
        icon.paste(image, (0, 18))
        icon.resize((128, 128), Image.LANCZOS).save(OUT.parent.parent.parent / "public" / "favicon.png")
    image.save(OUT / f"{name}.webp", quality=72, alpha_quality=70, method=6)
    return name


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    everything = [*pictures.PICTURES, *world.WORLD]
    wanted = [a for a in sys.argv[1:] if not a.startswith("--")] or everything
    if "--all" not in sys.argv and wanted is everything:
        wanted = [n for n in everything if not (OUT / f"{n}.webp").exists()]
    with Pool(4) as pool:
        for done in pool.imap_unordered(draw, wanted, chunksize=1):
            print("drew", done)
    print(f"{sum(f.stat().st_size for f in OUT.glob('*.webp')) / 1e6:.2f} MB in {OUT}")
