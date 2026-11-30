"""Cuts the single fruits out of the Roboflow "FRUIT SEG1" photos for the mango check.

FRUIT SEG1 (https://universe.roboflow.com/sansan-5p4nm/fruit-seg1, CC BY 4.0) has piles and bunches of
mangoes (unripe to rotten, green to red) and bananas, with a box around each fruit. The mango check
needs exactly such varied, real-world mangoes: without them it took rotten, cut or red mangoes for other
fruits. Boxes smaller than 60 px are skipped; each box is cut with a 10% margin.

Writes data/fruit_seg1_crops/<train|eval>/<mango|banana>/. Crops from Roboflow's train split are for
training; those from its valid and test splits are kept aside for training/check_gate.py. Each original
photo is used once (Roboflow adds flipped/rotated copies to the train split).

    python training/crop_fruit_seg1.py [folder of the COCO export]
"""
from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path

from PIL import Image

from common import ROOT, source_key

SRC = ROOT / "data" / "downloads" / "roboflow" / "fruit-seg1"
OUT = ROOT / "data" / "fruit_seg1_crops"


def main() -> None:
    src = Path(sys.argv[1]) if len(sys.argv) > 1 else SRC
    seen, counts = set(), defaultdict(int)
    for split in ("test", "valid", "train"):  # aside-splits first, so an original never lands in both
        coco = json.loads((src / split / "_annotations.coco.json").read_text(encoding="utf-8"))
        cats = {c["id"]: c["name"] for c in coco["categories"]}
        boxes = defaultdict(list)
        for a in coco["annotations"]:
            boxes[a["image_id"]].append(a)
        dest = "train" if split == "train" else "eval"
        for im in coco["images"]:
            key = source_key(Path(im["file_name"]))
            if key in seen:
                continue
            seen.add(key)
            img = None
            for i, a in enumerate(boxes[im["id"]]):
                x, y, w, h = a["bbox"]
                kind = "mango" if "mango" in cats[a["category_id"]] else "banana"
                if min(w, h) < 60:
                    continue
                img = img or Image.open(src / split / im["file_name"]).convert("RGB")
                crop = img.crop((max(0, x - .1 * w), max(0, y - .1 * h), min(img.width, x + 1.1 * w), min(img.height, y + 1.1 * h)))
                path = OUT / dest / kind / f"{key}_{i}.jpg"
                path.parent.mkdir(parents=True, exist_ok=True)
                crop.save(path, quality=92)
                counts[(dest, kind)] += 1
    for (dest, kind), n in sorted(counts.items()):
        print(dest, kind, n)


if __name__ == "__main__":
    main()
