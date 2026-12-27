#!/usr/bin/env python3
"""Klipper ett bildark med transparent bakgrund till ett kort per föremål (Rita-gissa).

Kör: python3 scripts/klipp-ark.py ark-01.png 1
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
        if word >= 300:
            continue
        if not pixels:
            sys.exit(f'Ruta {index + 1} är tom.')
        mask = bytearray(width * height)
        for at in pixels:
            mask[at] = alpha[at]
        own = image.copy()
        own.putalpha(Image.frombytes('L', (width, height), bytes(mask)))
        crop = own.crop(own.getchannel('A').getbbox())
        side = round(max(crop.size) * (1 + 2 * AIR))
        square = Image.new('RGBA', (side, side), (0, 0, 0, 0))
        square.paste(crop, ((side - crop.width) // 2, (side - crop.height) // 2))
        name = f'vardag-{word + 1}' if word < 200 else f'jul-{word - 199}'
        square.resize((SIZE, SIZE), Image.LANCZOS).save(out / f'{name}.webp', quality=82)
    print(f'Ark {number} klippt till {out}. Lägg in id:n i server/src/drawingPictures.ts.')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    cut(sys.argv[1], int(sys.argv[2]), Path(__file__).resolve().parent.parent / 'web/public/rita')
