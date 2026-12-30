#!/usr/bin/env python3
"""Klipper ett bildark med transparent bakgrund till ett kort per föremål (Rita-gissa).

Kör: python3 scripts/klipp-ark.py ark-01.png 1
Redan klippta föremål (rita-jul-57.png …): python3 scripts/klipp-ark.py --enskilda <mapp>
Arket har 4 × 4 föremål i ordlistans ordning, se docs/specs/minispel/RITA_GISSA_BILDPROMPTAR.md.
Varje föremål klipps efter sin genomskinliga kontur, så det får sticka utanför sin ruta. Kräver Pillow.
"""
import sys
from pathlib import Path
from PIL import Image

SIZE, AIR, SOLID, SPECK = 384, 0.08, 40, 80


def parts(alpha, width, height):
    """Sammanhängande ytor som syns."""
    seen = bytearray(width * height)
    for start in range(width * height):
        if seen[start] or alpha[start] < SOLID:
            continue
        seen[start] = 1
        stack, found = [start], []
        while stack:
            at = stack.pop()
            found.append(at)
            x = at % width
            for near in (at - 1 if x else -1, at + 1 if x < width - 1 else -1, at - width, at + width):
                if 0 <= near < width * height and not seen[near] and alpha[near] >= SOLID:
                    seen[near] = 1
                    stack.append(near)
        if len(found) >= SPECK:
            yield found


def save(image, path):
    """Föremålet mitt i ett kvadratiskt kort med lite luft."""
    crop = image.crop(image.getchannel('A').point(lambda a: 255 if a >= SOLID else 0).getbbox())
    side = round(max(crop.size) * (1 + 2 * AIR))
    square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    square.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
    square.resize((SIZE, SIZE), Image.LANCZOS).save(f'{path}.webp', quality=82)


def cut(sheet, number, out):
    image = Image.open(sheet).convert('RGBA')
    width, height = image.size
    alpha = image.getchannel('A').tobytes()
    cells = [[] for _ in range(16)]
    for part in parts(alpha, width, height):
        # Ytan hör till den ruta dess mitt ligger i.
        x = sum(at % width for at in part) / len(part)
        y = sum(at // width for at in part) / len(part)
        cells[int(y * 4 / height) * 4 + int(x * 4 / width)] += part
    out.mkdir(parents=True, exist_ok=True)
    first = (number - 1) * 16
    for index, pixels in enumerate(cells):
        word = first + index
        # Ark 1–19 är de första 300 orden. Ark 20 (#1291) är vardagsorden 201–216.
        if number < 20 and word >= 300:
            continue
        if not pixels:
            sys.exit(f'Ruta {index + 1} är tom.')
        mask = bytearray(width * height)
        for at in pixels:
            mask[at] = alpha[at]
        own = image.copy()
        own.putalpha(Image.frombytes('L', (width, height), bytes(mask)))
        name = f'vardag-{201 + index}' if number == 20 else f'vardag-{word + 1}' if word < 200 else f'jul-{word - 199}'
        save(own, out / name)
    print(f'Ark {number} klippt till {out}. Lägg in id:n i server/src/drawingPictures.ts.')


if __name__ == '__main__':
    target = Path(__file__).resolve().parent.parent / 'web/public/rita'
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    if sys.argv[1] == '--enskilda':
        for file in sorted(Path(sys.argv[2]).glob('rita-*.png')):
            save(Image.open(file).convert('RGBA'), target / file.stem.removeprefix('rita-'))
    else:
        cut(sys.argv[1], int(sys.argv[2]), target)
