#!/usr/bin/env python3
"""Convert a See-through web-demo PSD (with layer masks) into rig-parts wrapper format."""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
from PIL import Image, ImageDraw
from psd_tools import PSDImage


def make_checker(w: int, h: int, cell: int = 12) -> Image.Image:
    img = Image.new("RGBA", (w, h), (236, 239, 245, 255))
    px = img.load()
    for y in range(h):
        by = (y // cell) & 1
        for x in range(w):
            if ((x // cell) & 1) ^ by:
                px[x, y] = (214, 220, 230, 255)
    return img


def main() -> None:
    parser = argparse.ArgumentParser(description="Convert See-through PSD to rig-parts layers.json + RGBA PNGs")
    parser.add_argument("psd", type=Path, help="Input .psd from See-through")
    parser.add_argument("out_dir", type=Path, help="Output directory for layers.json and PNGs")
    parser.add_argument("--sheet", type=Path, default=None, help="Optional contact sheet PNG path")
    args = parser.parse_args()

    psd = PSDImage.open(args.psd)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    for existing in args.out_dir.glob("*"):
        if existing.is_file():
            existing.unlink()

    manifest = []
    extracted = []
    for i, layer in enumerate(psd):
        full = Image.new("RGBA", (psd.width, psd.height), (0, 0, 0, 0))
        comp = layer.composite()
        if comp is not None:
            full.paste(comp, (layer.left, layer.top), comp)
        bb = full.getbbox()
        if bb is None:
            continue
        crop = full.crop(bb)
        fname = f"{i:02d}_{layer.name}.png"
        crop.save(args.out_dir / fname)
        manifest.append({
            "name": layer.name,
            "filename": fname,
            "left": bb[0],
            "top": bb[1],
            "right": bb[2],
            "bottom": bb[3],
            "depth_median": None,
        })
        extracted.append((i, layer.name, full))

    (args.out_dir / "layers.json").write_text(
        json.dumps({"width": psd.width, "height": psd.height, "layers": manifest}, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Exported {len(manifest)} layers ({psd.width}x{psd.height}) -> {args.out_dir}")

    if args.sheet and extracted:
        cols = 5
        rows = math.ceil(len(extracted) / cols)
        cell_w, cell_h, pad, header_h = 280, 312, 14, 46
        sheet = Image.new("RGB", (cols * cell_w + (cols + 1) * pad, header_h + rows * cell_h + (rows + 1) * pad), (22, 25, 34))
        draw = ImageDraw.Draw(sheet)
        draw.text((pad, 14), f"{args.psd.name} — {len(extracted)} layers ({psd.width}x{psd.height})", fill=(235, 242, 255))
        checker = make_checker(cell_w, cell_w, 12)
        for k, (i, name, full) in enumerate(extracted):
            r, c = divmod(k, cols)
            x0, y0 = pad + c * (cell_w + pad), header_h + pad + r * (cell_h + pad)
            thumb = full.copy()
            thumb.thumbnail((cell_w, cell_w), Image.LANCZOS)
            tile = checker.copy()
            tile.alpha_composite(thumb, ((cell_w - thumb.width) // 2, (cell_w - thumb.height) // 2))
            sheet.paste(tile.convert("RGB"), (x0, y0))
            draw.rectangle([x0, y0 + cell_w, x0 + cell_w, y0 + cell_h], fill=(32, 37, 50))
            draw.text((x0 + 8, y0 + cell_w + 8), f"{i:02d} {name}", fill=(225, 232, 245))
            draw.rectangle([x0, y0, x0 + cell_w - 1, y0 + cell_h - 1], outline=(62, 72, 95), width=1)
        args.sheet.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(args.sheet)
        print(f"Saved contact sheet -> {args.sheet}")


if __name__ == "__main__":
    main()
