"""Grad-CAM heatmaps: which part of the photo made the model decide.

    python training/heatmap.py add                    # add the heatmap output to web/models/*/model.onnx
    python training/heatmap.py report --task leaf     # reports/leaf/heatmaps.png from Kaggle test images

How it works
------------
MobileNetV3 ends in: features A (960 x 7 x 7) -> average pool -> Linear(960->1280) -> Hardswish
-> Linear(1280->classes). Grad-CAM weights each of the 960 feature maps by how much it raises
the top class score (the gradient), then adds them up. For this head the gradient has a
closed form, so `add_gradcam` computes it inside the ONNX graph with a few extra nodes:

    c     = argmax(logits)
    dz    = W2[c] * hardswish'(z)          z = W1 . avgpool(A) + b1
    alpha = dz . W1                        (one weight per feature map, 960 values)
    cam   = relu(sum_k alpha_k * A_k)      (7 x 7 map, upscaled over the photo)

No retraining and no new weights: the model file grows by a few bytes and the app gets the
heatmap from the same run that gives the prediction. `verify` checks it against PyTorch autograd.

The map covers the square the model sees: the centre crop of the photo (shortest side).
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import onnx
from onnx import TensorProto, helper, numpy_helper
from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import REPORTS, ROOT, WEB_MODELS, class_of  # noqa: E402

TASK_NAMES = ("gate", "leaf", "fruit_disease", "fruit_grade", "fruit_variety", "ripeness")
CAM = "cam"


# ---------------------------------------------------------------- ONNX graph surgery
def _head(graph):
    """Finds the feature map, the two classifier Gemms and their weights."""
    # The last pool feeds the classifier; earlier ones belong to squeeze-excite blocks.
    gap = [n for n in graph.node if n.op_type == "GlobalAveragePool"][-1]
    gemms = [n for n in graph.node if n.op_type == "Gemm"]
    g1, g2 = gemms[-2], gemms[-1]
    act = next(n for n in graph.node if n.input and n.input[0] == g1.output[0])
    for g in (g1, g2):
        attrs = {a.name: helper.get_attribute_value(a) for a in g.attribute}
        assert attrs.get("transB") == 1 and attrs.get("alpha", 1.0) == 1.0, "unexpected Gemm layout"
    assert act.op_type == "HardSwish" and g2.input[0] == act.output[0], "unexpected classifier head"
    return gap.input[0], g1.output[0], g2.output[0], g1.input[1], g2.input[1]


def add_gradcam(model: onnx.ModelProto) -> onnx.ModelProto:
    """Adds a second output `cam` [batch, H, W] (Grad-CAM for the top class). Idempotent."""
    g = model.graph
    if any(o.name == CAM for o in g.output):
        return model
    feats, z, logits, w1, w2 = _head(g)

    def const(name, value, dtype=np.float32):
        g.initializer.append(numpy_helper.from_array(np.array(value, dtype=dtype), f"gradcam/{name}"))
        return f"gradcam/{name}"

    k = lambda s: f"gradcam/{s}"  # noqa: E731
    neg3, pos3 = const("neg3", -3.0), const("pos3", 3.0)
    zero, one = const("zero", 0.0), const("one", 1.0)
    third, half = const("third", 1.0 / 3.0), const("half", 0.5)
    axis1 = const("axis1", [1], np.int64)
    flat = const("flat", [0, 0, -1], np.int64)
    hw_idx = const("bhw", [0, 2, 3], np.int64)

    g.node.extend([
        helper.make_node("ArgMax", [logits], [k("cls")], axis=1, keepdims=0),
        helper.make_node("Gather", [w2, k("cls")], [k("dh")], axis=0),          # d score / d h
        # hardswish'(z) = 0 (z < -3), 1 (z > 3), z/3 + 1/2 otherwise
        helper.make_node("Less", [z, neg3], [k("lt")]),
        helper.make_node("Greater", [z, pos3], [k("gt")]),
        helper.make_node("Mul", [z, third], [k("z3")]),
        helper.make_node("Add", [k("z3"), half], [k("mid")]),
        helper.make_node("Where", [k("gt"), one, k("mid")], [k("d1")]),
        helper.make_node("Where", [k("lt"), zero, k("d1")], [k("dact")]),
        helper.make_node("Mul", [k("dh"), k("dact")], [k("dz")]),
        helper.make_node("MatMul", [k("dz"), w1], [k("alpha")]),                  # [B, C]
        helper.make_node("Unsqueeze", [k("alpha"), axis1], [k("alpha3")]),        # [B, 1, C]
        helper.make_node("Reshape", [feats, flat], [k("feat_flat")]),             # [B, C, H*W]
        helper.make_node("MatMul", [k("alpha3"), k("feat_flat")], [k("cam_flat")]),  # [B, 1, H*W]
        helper.make_node("Shape", [feats], [k("fshape")]),
        helper.make_node("Gather", [k("fshape"), hw_idx], [k("bhw_shape")], axis=0),
        helper.make_node("Reshape", [k("cam_flat"), k("bhw_shape")], [k("cam_raw")]),
        helper.make_node("Relu", [k("cam_raw")], [CAM]),
    ])
    g.output.append(helper.make_tensor_value_info(CAM, TensorProto.FLOAT, ["batch", "h", "w"]))
    onnx.checker.check_model(model)
    return model


def verify(model: onnx.ModelProto, x: np.ndarray) -> float:
    """Max difference between the in-graph heatmap and Grad-CAM computed by PyTorch autograd."""
    import onnxruntime as ort
    import torch
    import torch.nn.functional as F

    probe = onnx.ModelProto()
    probe.CopyFrom(model)
    feats, *_ , w1, w2 = _head(probe.graph)
    probe.graph.output.append(helper.make_tensor_value_info(feats, TensorProto.FLOAT, None))
    sess = ort.InferenceSession(probe.SerializeToString())
    probs, cam, a = sess.run(["probs", CAM, feats], {"input": x})

    inits = {i.name: torch.from_numpy(numpy_helper.to_array(i).copy()) for i in model.graph.initializer}
    gemms = [n for n in model.graph.node if n.op_type == "Gemm"]
    b1, b2 = inits[gemms[-2].input[2]], inits[gemms[-1].input[2]]
    A = torch.from_numpy(a).requires_grad_(True)
    logits = F.hardswish(A.mean((2, 3)) @ inits[w1].T + b1) @ inits[w2].T + b2
    assert np.abs(logits.softmax(1).detach().numpy() - probs).max() < 1e-4, "head re-implementation mismatch"
    logits.gather(1, logits.argmax(1, keepdim=True)).sum().backward()
    alpha = A.grad.mean((2, 3), keepdim=True)
    ref = F.relu((alpha * A).sum(1)).detach().numpy() * (a.shape[2] * a.shape[3])  # same scale as graph
    return float(np.abs(ref - cam).max() / max(1e-6, np.abs(ref).max()))


# ---------------------------------------------------------------- drawing (same look as the app)
def center_square(img: Image.Image) -> Image.Image:
    """The part of the photo the model sees (Resize + CenterCrop keeps the centre square)."""
    s = min(img.size)
    left, top = (img.width - s) // 2, (img.height - s) // 2
    return img.crop((left, top, left + s, top + s))


def overlay(img: Image.Image, cam: np.ndarray, size: int = 320) -> Image.Image:
    """Yellow -> red heat over the centre crop. Strong areas are opaque, weak ones show the photo."""
    base = center_square(img.convert("RGB")).resize((size, size), Image.Resampling.LANCZOS)
    m = cam.astype(np.float32)
    m = m / m.max() if m.max() > 0 else m
    heat = np.asarray(Image.fromarray(m).resize((size, size), Image.Resampling.BILINEAR))
    heat = np.clip(heat, 0, 1)[..., None]
    color = np.concatenate([np.full_like(heat, 255), 212 * (1 - heat), np.zeros_like(heat)], -1)  # #ffd400 -> #ff0000
    alpha = 0.78 * heat ** 0.9
    out = np.asarray(base, np.float32) * (1 - alpha) + color * alpha
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def run_with_cam(session, img: Image.Image, size: int):
    from train import transforms_for

    _, tf = transforms_for(size)
    x = tf(img.convert("RGB")).numpy()[None]
    probs, cam = session.run(["probs", CAM], {"input": x})
    return probs[0], cam[0]


# ---------------------------------------------------------------- commands
def cmd_add() -> None:
    from train import transforms_for

    for task in TASK_NAMES:
        path = WEB_MODELS / task / "model.onnx"
        if not path.exists():
            continue
        model = onnx.load(str(path))
        if any(o.name == CAM for o in model.graph.output):
            print(f"{task}: already has a heatmap output")
            continue
        add_gradcam(model)
        split = json.loads((REPORTS / task / "split.json").read_text(encoding="utf-8"))
        size = json.loads((WEB_MODELS / task / "metrics.json").read_text(encoding="utf-8"))["input_size"]
        _, tf = transforms_for(size)
        x = np.stack([tf(Image.open(ROOT / p).convert("RGB")).numpy() for p in split["test"][:6]])
        err = verify(model, x)
        assert err < 1e-3, f"{task}: heatmap differs from PyTorch Grad-CAM by {err:.2e}"
        onnx.save(model, str(path))
        print(f"{task}: heatmap output added (matches PyTorch Grad-CAM, rel. error {err:.1e})")


def cmd_report(task: str, per_class: int) -> None:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import onnxruntime as ort

    labels = json.loads((WEB_MODELS / task / "labels.json").read_text(encoding="utf-8"))
    size = json.loads((WEB_MODELS / task / "metrics.json").read_text(encoding="utf-8"))["input_size"]
    session = ort.InferenceSession(str(WEB_MODELS / task / "model.onnx"))
    if CAM not in [o.name for o in session.get_outputs()]:
        raise SystemExit("Model has no heatmap output yet. Run: python training/heatmap.py add")
    test = json.loads((REPORTS / task / "split.json").read_text(encoding="utf-8"))["test"]
    by_class = {c: [p for p in test if class_of(task, Path(p)) == c][:per_class] for c in labels}

    fig, axes = plt.subplots(len(labels), per_class * 2, figsize=(per_class * 2 * 1.7, len(labels) * 1.95))
    for r, c in enumerate(labels):
        for j in range(per_class):
            ax_img, ax_cam = axes[r, 2 * j], axes[r, 2 * j + 1]
            for ax in (ax_img, ax_cam):
                ax.axis("off")
            if j >= len(by_class[c]):
                continue
            img = ImageOps.exif_transpose(Image.open(ROOT / by_class[c][j])).convert("RGB")
            probs, cam = run_with_cam(session, img, size)
            k = int(probs.argmax())
            ax_img.imshow(center_square(img).resize((224, 224)))
            ax_cam.imshow(overlay(img, cam, 224))
            ok = "OK" if labels[k] == c else "WRONG"
            ax_img.set_title(f"actual: {c}", fontsize=7, loc="left")
            ax_cam.set_title(f"{ok}: {labels[k]} {probs[k]:.0%}", fontsize=7, loc="left",
                             color="black" if ok == "OK" else "red")
    fig.suptitle(f"Grad-CAM on held-out test photos: {task} (red = most influence on the prediction)", fontsize=10)
    fig.tight_layout()
    out = REPORTS / task / "heatmaps.png"
    fig.savefig(out, dpi=110)
    plt.close(fig)
    # Smaller JPEG copy for the app's Datasets page.
    web = WEB_MODELS.parent / "data" / "heatmaps"
    web.mkdir(parents=True, exist_ok=True)
    Image.open(out).convert("RGB").save(web / f"{task}.jpg", quality=82, optimize=True)
    print(f"wrote {out.relative_to(ROOT)} and web/data/heatmaps/{task}.jpg")


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("add", help="add the heatmap output to the exported models")
    rep = sub.add_parser("report", help="heatmap grid of test photos -> reports/<task>/heatmaps.png")
    rep.add_argument("--task", choices=TASK_NAMES + ("all",), default="all")
    rep.add_argument("--per-class", type=int, default=3)
    args = ap.parse_args()
    if args.cmd == "add":
        cmd_add()
    else:
        for t in (TASK_NAMES if args.task == "all" else (args.task,)):
            cmd_report(t, args.per_class)


if __name__ == "__main__":
    main()
