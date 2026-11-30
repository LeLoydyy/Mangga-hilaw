"""Checks the mango check (gate model) the way the app uses it, on photos it was not trained on.

The app stops a scan and asks the user when the gate's top answer is
  - the other mango part (a fruit in leaf mode, or the reverse) at 60% or more, or
  - "Other" (not a mango) at the "not a mango" cutoff or more (GATE_CUTOFF in web/js/app.js)
(WRONG_MODE_CUTOFF and GATE_CUTOFF in web/js/app.js). This script counts how often that happens:

  should pass (every question is unnecessary)
    - real carabao fruits photographed at home (Roboflow "Defect Detection Thesis"), fruit mode
    - Fruits-360 mango photos kept aside by download_non_mango.py, fruit mode
    - mangoes cut from FRUIT SEG1's valid/test photos (piles, rotten, cut, red), fruit mode
    - MangoLeafBD leaves that the gate sample did not use, leaf mode
  should be stopped
    - Caltech-101 photos the gate sample did not use, leaf and fruit mode
    - other fruits kept aside (Fruits-360 test photos, e.g. lychee, rambutan, salak), fruit mode
    - other plants' leaves kept aside (PlantVillage, medicinal leaves), leaf mode
    - bananas cut from FRUIT SEG1's valid/test photos, fruit mode

    python training/check_gate.py
    python training/check_gate.py --model path/to/other/gate/model.onnx --json out.json
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import onnxruntime as ort
from PIL import Image

from check_home_photos import crops
from common import CALTECH, IMG_EXT, ROOT, WEB_MODELS, list_gate
from train import transforms_for

WRONG_MODE = 0.6
CUTOFFS = (0.6, 0.75, 0.9)  # "not a mango" cutoffs to compare; the app uses GATE_CUTOFF
HOME = ROOT / "data" / "downloads" / "roboflow" / "defect-detection-thesis-ethw3"
EVAL = ROOT / "data" / "non_mango" / "eval"
SEG1 = ROOT / "data" / "fruit_seg1_crops" / "eval"


def asked(p: dict, mode: str, not_mango: float) -> bool:
    """Whether the app would stop this photo with a question in this mode."""
    other_part = "Mango fruit" if mode == "leaf" else "Mango leaf"
    top = max(p, key=p.get)
    return (top == other_part and p[top] >= WRONG_MODE) or (top == "Other" and p[top] >= not_mango)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", type=Path, default=WEB_MODELS / "gate" / "model.onnx")
    ap.add_argument("--json", type=Path, help="also write the numbers to this file")
    args = ap.parse_args()
    labels = json.loads((WEB_MODELS / "gate" / "labels.json").read_text(encoding="utf-8"))
    sess = ort.InferenceSession(str(args.model))
    _, tf = transforms_for(224)

    def probs(img) -> dict:
        return dict(zip(labels, sess.run(["probs"], {"input": tf(img.convert("RGB")).numpy()[None]})[0][0].tolist()))

    def files(*dirs):
        return [p for d in dirs if d.exists() for p in sorted(d.rglob("*")) if p.suffix.lower() in IMG_EXT]

    used = {p.resolve() for p, _ in list_gate()[1]}
    unseen_leaves = sorted(p for p in (ROOT / "Mango Leaves Disease").rglob("*")
                           if p.suffix.lower() in IMG_EXT and p.resolve() not in used)[::5]
    unseen_other = sorted(p for d in CALTECH.iterdir() if d.is_dir() and d.name != "Faces_easy"
                          for p in d.iterdir() if p.suffix.lower() in IMG_EXT and p.resolve() not in used)[::10]

    sets = [  # (name, mode, should be stopped, probabilities)
        ("Carabao fruits at home", "fruit", False, [probs(img) for _, img in crops(HOME)] if HOME.exists() else []),
        ("Fruits-360 mangoes", "fruit", False, [probs(Image.open(p)) for p in files(EVAL / "fruits360_mango")]),
        ("FRUIT SEG1 mangoes (piles, rotten, red)", "fruit", False, [probs(Image.open(p)) for p in files(SEG1 / "mango")]),
        ("Unseen mango leaves", "leaf", False, [probs(Image.open(p)) for p in unseen_leaves]),
        ("Unseen Caltech-101 objects", "leaf", True, other := [probs(Image.open(p)) for p in unseen_other]),
        ("Unseen Caltech-101 objects", "fruit", True, other),
        ("Other fruits (Fruits-360)", "fruit", True, [probs(Image.open(p)) for p in files(EVAL / "fruits360")]),
        ("FRUIT SEG1 bananas", "fruit", True, [probs(Image.open(p)) for p in files(SEG1 / "banana")]),
        ("Other plants' leaves", "leaf", True,
         [probs(Image.open(p)) for p in files(EVAL / "plantvillage", EVAL / "medicinal")]),
    ]
    out = {}
    print("Share of photos stopped with a question, by 'not a mango' cutoff (wrong mode always at 60%):")
    print(f"{'photos (mode)':48s}" + "".join(f"{c:>8.0%}" for c in CUTOFFS) + "   wanted")
    for name, mode, should, ps in sets:
        if not ps:
            continue
        rates = {c: sum(asked(p, mode, c) for p in ps) / len(ps) for c in CUTOFFS}
        label = f"{name} ({mode}, {len(ps)})"
        print(f"{label:48s}" + "".join(f"{r:>8.1%}" for r in rates.values()) + f"   {'stopped' if should else 'passed'}")
        out[f"{name} ({mode} mode)"] = {"photos": len(ps), "should_be_stopped": should,
                                         **{f"stopped_at_{int(c * 100)}": round(r, 4) for c, r in rates.items()}}
    if args.json:
        args.json.write_text(json.dumps(out, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
