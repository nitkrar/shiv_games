"""Render the home-screen PNG icons from public/icons/icon.svg with resvg."""

from pathlib import Path

import resvg_py

ICONS = Path(__file__).resolve().parents[1] / 'public/icons'
SIZES = {'icon-512.png': 512, 'icon-192.png': 192, 'apple-touch-icon.png': 180}


def main():
    source = (ICONS / 'icon.svg').read_text(encoding='utf-8')
    for name, size in SIZES.items():
        (ICONS / name).write_bytes(bytes(resvg_py.svg_to_bytes(svg_string=source, width=size, height=size)))
        print(name, flush=True)


if __name__ == '__main__':
    main()
