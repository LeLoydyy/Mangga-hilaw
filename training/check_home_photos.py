"""Rough real-world check of the fruit-disease model on mangoes photographed at home.

Uses the CC BY 4.0 Roboflow dataset "Defect Detection Thesis"
(https://universe.roboflow.com/shiloh-tucxz/defect-detection-thesis-ethw3, version 14, COCO export,
needs a free Roboflow API key to download). Only the uploaders' own phone photos (file names starting
with IMG) with exactly one labelled fruit are used, one copy per source photo, cropped to the box.
Their labels are "Defective / Not Defective" by another student team, not verified by an
agriculturist, so this is a rough check, not the field test.

    python training/check_home_photos.py data/downloads/roboflow/defect-detection-thesis-ethw3
    python training/check_home_photos.py <folder> --model path/to/other/model.onnx
"""
from __future__ import annotations

import argparse
import json
import re
from collections import defaultdict
from pathlib import Path

import onnxruntime as ort
from PIL import Image

from common import WEB_MODELS
from train import transforms_for

CUTOFFS = (0.5, 0.75)


def crops(folder: Path):
    seen = set()
    for split in ("test", "valid", "train"):  # unaugmented splits first
        js = json.loads((folder / split / "_annotations.coco.json").read_text(encoding="utf-8"))
        cats = {c["id"]: c["name"] for c in js["categories"]}
        anns = defaultdict(list)
        for a in js["annotations"]:
            anns[a["image_id"]].append(a)
        for im in js["images"]:
            src = re.sub(r"_(jpe?g|png)\.rf\..*$", "", Path(im["file_name"]).stem, flags=re.I)
            if not src.startswith("IMG") or src in seen or len(anns[im["id"]]) != 1:
                continue
            seen.add(src)
            a = anns[im["id"]][0]
            x, y, w, h = a["bbox"]
            img = Image.open(folder / split / im["file_name"]).convert("RGB")
            box = (max(0, x - .08 * w), max(0, y - .08 * h), min(img.width, x + 1.08 * w), min(img.height, y + 1.08 * h))
            yield cats[a["category_id"]], img.crop(box)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("folder", type=Path)
    ap.add_argument("--model", type=Path, default=WEB_MODELS / "fruit_disease" / "model.onnx")
    args = ap.parse_args()
    labels = json.loads((WEB_MODELS / "fruit_disease" / "labels.json").read_text(encoding="utf-8"))
    _, tf = transforms_for(224)
    sess = ort.InferenceSession(str(args.model))
    rows = []
    for truth, crop in crops(args.folder):
        p = sess.run(["probs"], {"input": tf(crop).numpy()[None]})[0][0]
        rows.append((truth, labels[int(p.argmax())], float(p.max())))
    for truth in ("Not Defective", "Defective"):
        r = [x for x in rows if x[0] == truth]
        print(f"{truth}: {len(r)} photos")
        for t in CUTOFFS:
            healthy = sum(1 for _, k, c in r if k == "Healthy" and c >= t) / len(r)
            disease = sum(1 for _, k, c in r if k != "Healthy" and c >= t) / len(r)
            print(f"  cutoff {t:.0%}: Healthy {healthy:.0%} | a disease {disease:.0%} | not sure {1 - healthy - disease:.0%}")


if __name__ == "__main__":
    main()
