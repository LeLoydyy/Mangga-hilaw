"""Makes the exported models 2 times smaller to download (17 MB -> 8.5 MB each).

Every large weight table (convolutions and the classifier) is stored as 16-bit floats, plus a Cast node
that turns it back into float32 when the app loads the model. Only the stored weights change: the
computation still runs in float32, so results stay practically identical. The script checks that on real
photos before replacing a model: the top answer must be the same for at least 99% of the photos and the
scores may differ by at most 0.05 (measured: at most 0.006). 8-bit integer weights (4 times smaller) were
tried and rejected: they changed the top answer for up to 9% of photos.
The original float32 model is kept in data/fp32_models/<task>/ (not in git) so the check can be repeated.

    python training/shrink_models.py                 # every model in web/models/
    python training/shrink_models.py --task gate     # after retraining one model
"""
from __future__ import annotations

import argparse
import json
import random
import shutil
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
from onnx import TensorProto, helper, numpy_helper
from PIL import Image

from common import IMG_EXT, REPORTS, ROOT, WEB_MODELS
from train import transforms_for

BACKUP = ROOT / "data" / "fp32_models"
WEIGHT_OPS = {"Conv", "Gemm", "MatMul", "Gather"}
MIN_SIZE = 1000  # small tensors (biases, tiny layers) stay float


def is_shrunk(model: onnx.ModelProto) -> bool:
    return any(n.op_type == "Cast" and n.name.endswith("_to_float32") for n in model.graph.node)


def shrink(model: onnx.ModelProto) -> onnx.ModelProto:
    g = model.graph
    users = {}
    for n in g.node:
        for x in n.input:
            users.setdefault(x, set()).add(n.op_type)
    new_inits, dq_nodes = [], []
    for init in g.initializer:
        w = numpy_helper.to_array(init)
        if w.dtype != np.float32 or w.size < MIN_SIZE or not (users.get(init.name, set()) & WEIGHT_OPS):
            new_inits.append(init)
            continue
        name = init.name
        new_inits.append(numpy_helper.from_array(w.astype(np.float16), name + "_f16"))
        # The float32 weight keeps its old name, so every node that used it is unchanged.
        dq_nodes.append(helper.make_node("Cast", [name + "_f16"], [name], to=TensorProto.FLOAT, name=name + "_to_float32"))
    del g.initializer[:]
    g.initializer.extend(new_inits)
    nodes = dq_nodes + list(g.node)
    del g.node[:]
    g.node.extend(nodes)
    onnx.checker.check_model(model)
    return model


def check_photos(task: str, n: int = 300) -> list[Path]:
    """Test photos of the task if they are on this computer, otherwise other mango photos."""
    split = REPORTS / task / "split.json"
    paths = []
    if split.exists():
        paths = [ROOT / p for p in json.loads(split.read_text(encoding="utf-8"))["test"]]
        paths = [p for p in paths if p.exists()]
    if len(paths) < 50:
        pool = [p for d in ("Mango Fruit Disease", "Mango Leaves Disease", "Mango Fruits") for p in (ROOT / d).rglob("*")
                if p.suffix.lower() in IMG_EXT]
        paths += random.Random(0).sample(pool, min(n, len(pool)))
    return paths[:n]


def compare(fp32: Path, small: Path, photos: list[Path]) -> dict:
    a, b = ort.InferenceSession(str(fp32)), ort.InferenceSession(str(small))
    _, tf = transforms_for(224)
    same = 0
    worst = cam_worst = 0.0
    for p in photos:
        x = tf(Image.open(p).convert("RGB")).numpy()[None]
        pa, ca = a.run(None, {"input": x})
        pb, cb = b.run(None, {"input": x})
        same += int(pa.argmax() == pb.argmax())
        worst = max(worst, float(np.abs(pa - pb).max()))
        if ca.size and ca.max() > 0:
            cam_worst = max(cam_worst, float(np.abs(ca / ca.max() - cb / max(cb.max(), 1e-9)).max()))
    return {"photos": len(photos), "same_top_answer": round(same / len(photos), 4),
            "max_score_difference": round(worst, 4), "max_heatmap_difference": round(cam_worst, 4)}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--task", help="only this model (default: all in web/models/)")
    args = ap.parse_args()
    tasks = [args.task] if args.task else sorted(d.name for d in WEB_MODELS.iterdir() if (d / "model.onnx").exists())
    for task in tasks:
        path = WEB_MODELS / task / "model.onnx"
        model = onnx.load(str(path))
        if is_shrunk(model):
            print(f"{task}: already shrunk ({path.stat().st_size / 1e6:.1f} MB)")
            continue
        backup = BACKUP / task / "model.onnx"
        backup.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(path, backup)
        tmp = path.with_suffix(".small.onnx")
        onnx.save(shrink(model), str(tmp))
        result = compare(backup, tmp, check_photos(task))
        ok = result["same_top_answer"] >= 0.99 and result["max_score_difference"] <= 0.05
        print(f"{task}: {backup.stat().st_size / 1e6:.1f} MB -> {tmp.stat().st_size / 1e6:.1f} MB, {result}"
              f" -> {'replaced' if ok else 'KEPT FLOAT MODEL (difference too large)'}")
        if ok:
            tmp.replace(path)
            metrics_path = WEB_MODELS / task / "metrics.json"
            metrics = json.loads(metrics_path.read_text(encoding="utf-8"))
            metrics["weights"] = {"storage": "float16, cast to float32 on load", **result,
                                  "size_mb": round(path.stat().st_size / 1e6, 2)}
            metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
        else:
            tmp.unlink()


if __name__ == "__main__":
    main()
