"""Train an Agrivision classifier and export it to ONNX for the mobile web app.

    python training/train.py --task leaf
    python training/train.py --task fruit_grade
    python training/train.py --task fruit_variety
    python training/train.py --task fruit_disease --bg-prob 0.4   # white-background photos: see backgrounds.py

Pipeline:
  1. Group each photo with its augmented copies and near-duplicates (see audit_datasets.py)
     so no group is split across train/val/test. That keeps test accuracy honest.
  2. Stratified 70/15/15 split by group, with a fixed seed so results can be reproduced.
  3. Transfer learning on ImageNet MobileNetV3-Large: train the new head first, then
     fine-tune the whole network at a lower learning rate. Keep the best val checkpoint.
  4. Evaluate once on the held-out test set, then write metrics, a confusion matrix and
     the exact split used to reports/<task>/.
  5. Export to web/models/<task>/model.onnx (softmax included, plus a Grad-CAM heatmap output,
     see heatmap.py) with labels.json/metrics.json.
"""
from __future__ import annotations

import argparse
import json
import random
import re
import time
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from sklearn.metrics import classification_report, confusion_matrix, f1_score
from torch import nn
from torch.utils.data import DataLoader, Dataset
from torchvision import models, transforms

from audit_datasets import dhash_variants, near_duplicate_pairs
from backgrounds import composite, fruit_mask
from common import IMG_EXT, REPORTS, ROOT, TASKS, WEB_MODELS, list_images, source_key
from heatmap import add_gradcam
from heatmap import verify as verify_gradcam

MEAN, STD = [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]


# ---------------------------------------------------------------- splitting
def make_groups(items) -> list[int]:
    """Union-find over (same source photo) and (near-duplicate image) links."""
    parent = list(range(len(items)))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    def union(a, b):
        parent[find(a)] = find(b)

    first = {}
    for i, (p, c) in enumerate(items):
        union(i, first.setdefault((c, source_key(p)), i))
    hashes = np.stack([dhash_variants(Image.open(p)) for p, _ in items])
    for i, j, _ in near_duplicate_pairs(hashes):
        union(i, j)
    return [find(i) for i in range(len(items))]


def split(items, groups, seed, frac=(0.70, 0.15, 0.15)):
    """Per-class group split so each class keeps roughly the same proportions."""
    rng = random.Random(seed)
    by_class = defaultdict(lambda: defaultdict(list))
    for i, (_, c) in enumerate(items):
        by_class[c][groups[i]].append(i)
    out = {"train": [], "val": [], "test": []}
    assignment = {}
    for c in sorted(by_class):
        gs = list(by_class[c].items())
        rng.shuffle(gs)
        n = sum(len(g) for _, g in gs)
        counts = dict.fromkeys(out, 0)
        for group, g in gs:
            if group in assignment:
                counts[assignment[group]] += len(g)
        for group, g in gs:
            if group not in assignment:
                name = ("train" if counts["train"] < frac[0] * n
                        else "val" if counts["val"] < frac[1] * n else "test")
                assignment[group] = name
                counts[name] += len(g)
            name = assignment[group]
            out[name].extend(g)
    return out


# ---------------------------------------------------------------- data
class ImageSet(Dataset):
    def __init__(self, images, labels, tf, cutouts=None, seed=0):
        self.images, self.labels, self.tf = images, labels, tf
        self.cutouts = cutouts  # per image: (fruit mask or None, probability of a new background)
        self.rng = np.random.default_rng(seed)

    def __len__(self):
        return len(self.images)

    def __getitem__(self, i):
        img = self.images[i]
        if self.cutouts:
            mask, prob = self.cutouts[i]
            if mask is not None and self.rng.random() < prob:
                img = composite(img, mask, self.rng)
        return self.tf(img), self.labels[i]


def load(path, size):
    """Load once, shrink so the short side is ~1.15x the model input (saves RAM and time)."""
    im = Image.open(path).convert("RGB")
    s = int(size * 1.15) / min(im.size)
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.Resampling.BILINEAR)


def transforms_for(size):
    train = transforms.Compose([
        transforms.RandomResizedCrop(size, scale=(0.6, 1.0)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomVerticalFlip(),
        transforms.RandomRotation(20),
        transforms.ColorJitter(0.3, 0.3, 0.2, 0.03),  # phone cameras vary in exposure/white balance
        transforms.ToTensor(),
        transforms.Normalize(MEAN, STD),
    ])
    # Must match the preprocessing in web/js/classifier.js: resize, center crop, normalize.
    evaluate = transforms.Compose([
        transforms.Resize(size), transforms.CenterCrop(size),
        transforms.ToTensor(), transforms.Normalize(MEAN, STD),
    ])
    return train, evaluate


# ---------------------------------------------------------------- model
def build_model(n_classes):
    m = models.mobilenet_v3_large(weights=models.MobileNet_V3_Large_Weights.IMAGENET1K_V2)
    m.classifier[3] = nn.Linear(m.classifier[3].in_features, n_classes)
    return m


def run_epoch(model, loader, opt=None, criterion=None):
    train = opt is not None
    model.train(train)
    if train:
        # Keep BatchNorm on its ImageNet running statistics. These datasets are photos of one
        # object on a plain background, so per-batch statistics differ a lot from what the
        # model sees at inference time and the head would learn features that vanish in eval.
        for mod in model.modules():
            if isinstance(mod, nn.BatchNorm2d):
                mod.eval()
    total, correct, loss_sum, probs, ys = 0, 0, 0.0, [], []
    with torch.set_grad_enabled(train):
        for x, y in loader:
            out = model(x)
            if train:
                loss = criterion(out, y)
                opt.zero_grad()
                loss.backward()
                opt.step()
                loss_sum += loss.item() * len(y)
            p = out.softmax(1)
            correct += (p.argmax(1) == y).sum().item()
            total += len(y)
            probs.append(p.detach())
            ys.append(y)
    return loss_sum / total, correct / total, torch.cat(probs).numpy(), torch.cat(ys).numpy()


def fit(model, train_dl, val_dl, epochs, lr, head_only, log):
    for name, p in model.named_parameters():
        p.requires_grad = (not head_only) or name.startswith("classifier")
    params = [p for p in model.parameters() if p.requires_grad]
    opt = torch.optim.AdamW(params, lr=lr, weight_decay=1e-4)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=epochs)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)
    best, best_state = -1.0, None
    for ep in range(1, epochs + 1):
        t = time.time()
        tr_loss, tr_acc, *_ = run_epoch(model, train_dl, opt, criterion)
        _, va_acc, *_ = run_epoch(model, val_dl)
        sched.step()
        phase = "head" if head_only else "fine-tune"
        line = (f"[{phase} {ep}/{epochs}] loss {tr_loss:.3f}  train {tr_acc:.3f}  "
                f"val {va_acc:.3f}  ({time.time() - t:.0f}s)")
        print(line, flush=True)
        log.append(line)
        if va_acc > best:
            best, best_state = va_acc, {k: v.clone() for k, v in model.state_dict().items()}
    model.load_state_dict(best_state)
    return best


# ---------------------------------------------------------------- export
class WithSoftmax(nn.Module):
    def __init__(self, m):
        super().__init__()
        self.m = m

    def forward(self, x):
        return self.m(x).softmax(1)


def export_onnx(model, size, path, check_x):
    import onnx
    import onnxruntime as ort

    model.eval()
    wrapped = WithSoftmax(model).eval()
    tmp = path.with_suffix(".tmp.onnx")
    torch.onnx.export(wrapped, torch.zeros(1, 3, size, size), str(tmp), input_names=["input"],
                      output_names=["probs"], dynamic_axes={"input": {0: "batch"}, "probs": {0: "batch"}},
                      opset_version=17, dynamo=False)
    # Single self-contained file for the browser, with the Grad-CAM heatmap as a second output.
    onnx.save(add_gradcam(onnx.load(str(tmp))), str(path))
    tmp.unlink()
    for extra in path.parent.glob("*.onnx.data"):
        extra.unlink()
    # Sanity check: ONNX Runtime must agree with PyTorch.
    ref = wrapped(check_x).detach().numpy()
    exported = onnx.load(str(path))
    got = ort.InferenceSession(str(path)).run(["probs"], {"input": check_x.numpy()})[0]
    cam_err = verify_gradcam(exported, check_x.numpy())
    assert cam_err < 1e-3, f"ONNX heatmap differs from PyTorch Grad-CAM by {cam_err}"
    diff = float(np.abs(ref - got).max())
    assert diff < 1e-3, f"ONNX output differs from PyTorch by {diff}"
    return diff


def save_confusion_png(cm, classes, path):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    fig, ax = plt.subplots(figsize=(1.1 * len(classes) + 2, 1.1 * len(classes) + 1.5))
    ax.imshow(cm, cmap="Greens")
    ax.set_xticks(range(len(classes)), classes, rotation=45, ha="right")
    ax.set_yticks(range(len(classes)), classes)
    ax.set_xlabel("Predicted")
    ax.set_ylabel("Actual")
    for i in range(len(classes)):
        for j in range(len(classes)):
            ax.text(j, i, cm[i, j], ha="center", va="center",
                    color="white" if cm[i, j] > cm.max() / 2 else "black")
    fig.tight_layout()
    fig.savefig(path, dpi=130)
    plt.close(fig)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--task", required=True)
    ap.add_argument("--dataset-dir", type=Path, action="append",
                    help="class-folder dataset under the repository; repeat to combine sources")
    ap.add_argument("--run-dir", type=Path, help="write experimental models and reports here")
    ap.add_argument("--size", type=int, default=224)
    ap.add_argument("--head-epochs", type=int, default=4)
    ap.add_argument("--ft-epochs", type=int, default=8)
    ap.add_argument("--batch", type=int, default=32)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--workers", type=int, default=0)
    ap.add_argument("--bg-prob", type=float, default=0.0,
                    help="share of training images per class pasted onto generated backgrounds (white-background datasets)")
    args = ap.parse_args()
    if not re.fullmatch(r"[a-z][a-z0-9_]*", args.task):
        ap.error("--task must be a lowercase identifier")
    if args.dataset_dir and not args.run_dir:
        ap.error("--dataset-dir requires --run-dir")
    if not args.dataset_dir and args.task not in TASKS:
        ap.error("--task must be a configured task when --dataset-dir is omitted")

    random.seed(args.seed)
    np.random.seed(args.seed)
    torch.manual_seed(args.seed)

    if args.dataset_dir:
        paths = set()
        for directory in args.dataset_dir:
            root = directory.resolve()
            images = {p for p in root.glob("*/*") if p.is_file() and p.suffix.lower() in IMG_EXT}
            if not root.is_relative_to(ROOT) or not images:
                ap.error(f"expected a nonempty class-folder dataset inside the repository: {directory}")
            paths.update(images)
        classes = sorted({p.parent.name for p in paths})
        items = [(p, classes.index(p.parent.name)) for p in sorted(paths)]
    else:
        classes, items = list_images(args.task)
    print(f"{args.task}: {len(items)} images, {len(classes)} classes")
    groups = make_groups(items)
    parts = split(items, groups, args.seed)
    for name, indices in parts.items():
        if {items[i][1] for i in indices} != set(range(len(classes))):
            ap.error(f"{name} split lacks one or more classes after grouping duplicates")
    print({k: len(v) for k, v in parts.items()}, f"({len(set(groups))} groups)")

    t = time.time()
    images = [load(p, args.size) for p, _ in items]
    labels = [c for _, c in items]
    print(f"Loaded images in {time.time() - t:.0f}s")
    train_tf, eval_tf = transforms_for(args.size)

    cutouts, bg_info = None, None
    if args.bg_prob > 0:
        masks = {i: fruit_mask(images[i]) for i in parts["train"]}
        usable = {c: sum(1 for i in parts["train"] if labels[i] == c and masks[i] is not None) for c in range(len(classes))}
        total = {c: sum(1 for i in parts["train"] if labels[i] == c) for c in range(len(classes))}
        # Same share of new backgrounds in every class, so the background never hints at the class.
        prob = {c: min(1.0, args.bg_prob * total[c] / max(1, usable[c])) for c in usable}
        cutouts = [(masks[i], prob[labels[i]]) for i in parts["train"]]
        bg_info = {"target_share": args.bg_prob,
                   "share_per_class": {classes[c]: round(min(usable[c], total[c] * args.bg_prob) / max(1, total[c]), 3) for c in usable}}
        print("background replacement:", bg_info)

    def loader(name, tf, shuffle):
        ds = ImageSet([images[i] for i in parts[name]], [labels[i] for i in parts[name]], tf,
                      cutouts if name == "train" else None, args.seed)
        return DataLoader(ds, batch_size=args.batch, shuffle=shuffle, num_workers=args.workers)

    train_dl, val_dl, test_dl = loader("train", train_tf, True), loader("val", eval_tf, False), loader("test", eval_tf, False)

    model = build_model(len(classes))
    log = []
    t0 = time.time()
    fit(model, train_dl, val_dl, args.head_epochs, 1e-3, True, log)
    best_val = fit(model, train_dl, val_dl, args.ft_epochs, 2e-4, False, log)
    train_secs = time.time() - t0

    _, test_acc, probs, y = run_epoch(model, test_dl)
    pred = probs.argmax(1)
    cm = confusion_matrix(y, pred, labels=range(len(classes)))
    report = classification_report(y, pred, labels=range(len(classes)), target_names=classes,
                                   output_dict=True, zero_division=0)
    print(classification_report(y, pred, labels=range(len(classes)), target_names=classes, zero_division=0))

    out_rep = args.run_dir / "reports" / args.task if args.run_dir else REPORTS / args.task
    out_web = args.run_dir / "models" / args.task if args.run_dir else WEB_MODELS / args.task
    out_rep.mkdir(parents=True, exist_ok=True)
    out_web.mkdir(parents=True, exist_ok=True)

    check_x = torch.stack([eval_tf(images[i]) for i in parts["test"][:4]])
    diff = export_onnx(model, args.size, out_web / "model.onnx", check_x)

    metrics = {
        "task": args.task,
        "title": TASKS.get(args.task, {}).get("title", args.task.replace("_", " ")),
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "architecture": "MobileNetV3-Large (ImageNet pretrained, fine-tuned)",
        "input_size": args.size,
        "mean": MEAN,
        "std": STD,
        "seed": args.seed,
        "split": {k: len(v) for k, v in parts.items()},
        "split_method": "stratified by class, grouped by source photo + near-duplicates (70/15/15)",
        "epochs": {"head": args.head_epochs, "fine_tune": args.ft_epochs},
        **({"background_replacement": bg_info} if bg_info else {}),
        "train_minutes": round(train_secs / 60, 1),
        "best_val_accuracy": round(best_val, 4),
        "test_accuracy": round(test_acc, 4),
        "test_macro_f1": round(f1_score(y, pred, average="macro"), 4),
        "per_class": {c: {k: round(report[c][k], 4) for k in ("precision", "recall", "f1-score", "support")}
                      for c in classes},
        "confusion_matrix": cm.tolist(),
        "onnx_max_abs_diff": diff,
        "classes": classes,
    }
    (out_rep / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    (out_rep / "training_log.txt").write_text("\n".join(log), encoding="utf-8")
    (out_rep / "split.json").write_text(json.dumps(
        {k: [str(items[i][0].relative_to(ROOT)).replace("\\", "/") for i in v] for k, v in parts.items()},
        indent=1), encoding="utf-8")
    save_confusion_png(cm, classes, out_rep / "confusion_matrix.png")
    (out_web / "labels.json").write_text(json.dumps(classes, indent=2), encoding="utf-8")
    (out_web / "metrics.json").write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    size_mb = (out_web / "model.onnx").stat().st_size / 1e6
    print(f"Test accuracy {test_acc:.4f} | macro-F1 {metrics['test_macro_f1']:.4f} | "
          f"model {size_mb:.1f} MB -> {out_web}")


if __name__ == "__main__":
    main()
