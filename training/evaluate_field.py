"""Evaluate the exported models on YOUR OWN photos (an external "field" test set).

The Kaggle test splits come from the same shooting sessions as the training images
(see the "Shooting sessions" column in reports/dataset_audit.md), so their accuracy is
optimistic. Photos taken by the team in local orchards measure real-world accuracy.

Put photos in folders named exactly like the classes (see web/models/<task>/labels.json):

    field_test/leaf/Anthracnose/*.jpg
    field_test/leaf/Healthy/*.jpg
    field_test/fruit_grade/Class_II/*.jpg
    field_test/fruit_disease/Anthracnose/*.jpg
    field_test/ripeness/Unripe/*.jpg
    ...

A class folder may be missing or empty. Then run:

    python training/evaluate_field.py

It evaluates the same ONNX file the app uses, with the same preprocessing, and writes
reports/field_test.md. For every wrong prediction it also saves a Grad-CAM heatmap to
reports/field_test/<task>/, so you can see whether the model looked at the leaf/fruit or
at the background.
"""
from __future__ import annotations

import json

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps
from sklearn.metrics import confusion_matrix

from common import IMG_EXT, REPORTS, ROOT, WEB_MODELS
from heatmap import CAM, overlay
from train import transforms_for

FIELD = ROOT / "field_test"
HEAT_DIR = REPORTS / "field_test"


def evaluate(task: str) -> list[str] | None:
    folder = FIELD / task
    if not folder.exists():
        return None
    labels = json.loads((WEB_MODELS / task / "labels.json").read_text(encoding="utf-8"))
    size = json.loads((WEB_MODELS / task / "metrics.json").read_text(encoding="utf-8"))["input_size"]
    _, tf = transforms_for(size)
    session = ort.InferenceSession(str(WEB_MODELS / task / "model.onnx"))
    outputs = ["probs"] + ([CAM] if CAM in [o.name for o in session.get_outputs()] else [])
    heat_dir = HEAT_DIR / task
    if heat_dir.exists():
        for old in heat_dir.glob("*.jpg"):
            old.unlink()

    unknown = [d.name for d in folder.iterdir() if d.is_dir() and d.name not in labels]
    files = [(p, labels.index(c)) for c in labels if (folder / c).exists()
             for p in sorted((folder / c).iterdir()) if p.suffix.lower() in IMG_EXT]
    if not files:
        return [f"## {task}", "", "No photos found.", ""]

    y_true, y_pred, conf, wrong = [], [], [], []
    for p, y in files:
        # exif_transpose: phone photos are often stored sideways with a rotation tag.
        img = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
        out = session.run(outputs, {"input": tf(img).numpy()[None]})
        probs = out[0][0]
        k = int(probs.argmax())
        y_true.append(y)
        y_pred.append(k)
        conf.append(float(probs[k]))
        if k != y:
            line = f"- `{p.relative_to(ROOT)}`: predicted **{labels[k]}** ({probs[k]:.0%})"
            if len(out) > 1:
                heat_dir.mkdir(parents=True, exist_ok=True)
                heat = heat_dir / f"{labels[y]}__{p.stem}.jpg"
                overlay(img, out[1][0]).save(heat, quality=85)
                line += f" - [heatmap](<{heat.relative_to(REPORTS).as_posix()}>)"
            wrong.append(line)

    y_true, y_pred, conf = map(np.array, (y_true, y_pred, conf))
    sure = conf >= (0.75 if task == "fruit_disease" else 0.5)  # same "unsure" thresholds as web/js/app.js
    present = sorted(set(y_true))
    lines = [f"## {task}", "",
             f"- Photos: {len(files)}",
             f"- Accuracy: **{(y_true == y_pred).mean():.1%}**",
             f"- App shows a diagnosis (above its 'not sure' cutoff) for {sure.mean():.0%} of photos; "
             f"accuracy on those: {(y_true[sure] == y_pred[sure]).mean() if sure.any() else float('nan'):.1%}",
             "", "| Class | Photos | Correct |", "|---|---:|---:|"]
    for c in present:
        m = y_true == c
        lines.append(f"| {labels[c]} | {m.sum()} | {(y_pred[m] == c).mean():.0%} |")
    cm = confusion_matrix(y_true, y_pred, labels=range(len(labels)))
    lines += ["", "Confusion matrix (rows = actual, columns = predicted):", "",
              "| | " + " | ".join(labels) + " |", "|---" * (len(labels) + 1) + "|"]
    lines += [f"| {labels[i]} | " + " | ".join(map(str, cm[i])) + " |" for i in present]
    if wrong:
        lines += ["", "Misclassified photos (red in the heatmap = what the model looked at):", ""] + wrong
    if unknown:
        lines += ["", f"Ignored folders (not a class name): {', '.join(unknown)}"]
    return lines + [""]


def main() -> None:
    sections = [s for t in ("leaf", "fruit_disease", "fruit_grade", "fruit_variety", "ripeness") if (s := evaluate(t))]
    if not sections:
        raise SystemExit(f"No field photos found. Create {FIELD}/<task>/<class>/ folders first (see docstring).")
    text = "\n".join(["# Agrivision field test (team's own photos)", ""] + sum(sections, []))
    REPORTS.mkdir(exist_ok=True)
    (REPORTS / "field_test.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
