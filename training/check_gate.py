"""Checks the mango check (gate model) the way the app uses it, on photos it was not trained on.

The app stops a scan and asks the user when the gate's top answer is
  - the other mango part (a fruit in leaf mode, or the reverse) at 60% or more, or
  - "Other" (not a mango) at 90% or more
(WRONG_MODE_CUTOFF and GATE_CUTOFF in web/js/app.js). This script counts how often that happens on:
  - real carabao fruits photographed at home (Roboflow "Defect Detection Thesis", never used for training),
    scanned in fruit mode: every question is unnecessary;
  - mango leaves from MangoLeafBD that the gate sample did not use, scanned in leaf mode: every question
    is unnecessary;
  - Caltech-101 photos that the gate sample did not use, scanned in leaf and in fruit mode: the app
    should ask every time.

    python training/check_gate.py
    python training/check_gate.py --model path/to/other/gate/model.onnx
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import onnxruntime as ort

from check_home_photos import crops
from common import CALTECH, IMG_EXT, ROOT, WEB_MODELS, list_gate
from train import transforms_for

WRONG_MODE, NOT_MANGO = 0.6, 0.9
HOME = ROOT / "data" / "downloads" / "roboflow" / "defect-detection-thesis-ethw3"


def stopped(p: dict, mode: str) -> str | None:
    """The question the app would ask for this photo in this mode, or None."""
    expected, other = ("Mango leaf", "Mango fruit") if mode == "leaf" else ("Mango fruit", "Mango leaf")
    top = max(p, key=p.get)
    if top == other and p[top] >= WRONG_MODE:
        return "wrong mode"
    if top == "Other" and p[top] >= NOT_MANGO:
        return "not a mango"
    return None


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

    from PIL import Image

    used = {p.resolve() for p, _ in list_gate()[1]}
    unseen_leaves = sorted(p for p in (ROOT / "Mango Leaves Disease").rglob("*")
                           if p.suffix.lower() in IMG_EXT and p.resolve() not in used)[::5]  # every 5th: ~560 photos
    unseen_other = sorted(p for d in CALTECH.iterdir() if d.is_dir() and d.name != "Faces_easy"
                          for p in d.iterdir() if p.suffix.lower() in IMG_EXT and p.resolve() not in used)[::10]

    out = {}

    def report(name, results, mode, should_stop):
        n = len(results)
        counts = {k: sum(r == k for r in results) for k in ("wrong mode", "not a mango")}
        asked = counts["wrong mode"] + counts["not a mango"]
        out[f"{name} ({mode} mode)"] = {"photos": n, "asked": round(asked / n, 4), **{k: round(v / n, 4) for k, v in counts.items()}}
        verdict = "asked (correct)" if should_stop else "asked (unnecessary)"
        print(f"{name} ({mode} mode, {n} photos): {verdict} {asked / n:.1%}"
              f"  [wrong mode {counts['wrong mode'] / n:.1%}, not a mango {counts['not a mango'] / n:.1%}]")

    home = [stopped(probs(img), "fruit") for _, img in crops(HOME)] if HOME.exists() else []
    if home:
        report("Carabao fruits at home", home, "fruit", False)
    report("Unseen mango leaves", [stopped(probs(Image.open(p)), "leaf") for p in unseen_leaves], "leaf", False)
    other = [probs(Image.open(p)) for p in unseen_other]
    report("Unseen non-mango photos", [stopped(p, "leaf") for p in other], "leaf", True)
    report("Unseen non-mango photos", [stopped(p, "fruit") for p in other], "fruit", True)
    if args.json:
        args.json.write_text(json.dumps(out, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
