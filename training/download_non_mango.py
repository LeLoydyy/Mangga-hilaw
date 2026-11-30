"""Downloads photos of other fruits and other plants' leaves for the mango check ("not a mango").

Without them the mango check only knew everyday objects as "not a mango", so it called any fruit (for
example lansones) a mango fruit and any leaf a mango leaf. Sources (Hugging Face, Parquet files):

  Fruits-360        PedroSampaio/fruits-360            MIT        111 fruits and vegetables + 2 mango classes
  PlantVillage      geraldmc/plantvillage-full         CC0        leaves of 14 crops (apple, grape, tomato, corn...)
  Medicinal leaves  Project-AgML/medicinal_leaf_species_classification  CC BY 4.0  6 tropical plants (neem, curry...)

Writes a balanced sample as JPEG files:
  data/non_mango/train/<source>/<class>/   for training (the mango check splits these 70/15/15 itself)
  data/non_mango/eval/<source>/<class>/    never trained on, for training/check_gate.py
Fruits-360's two mango classes go to <source> = fruits360_mango (they count as "Mango fruit"), so that a
fruit on a white background does not by itself mean "not a mango".

    python training/download_non_mango.py
"""
from __future__ import annotations

import io
import json
import re
import urllib.request
from collections import defaultdict
from pathlib import Path

import pyarrow.parquet as pq
from PIL import Image

from common import ROOT

CACHE = ROOT / "data" / "downloads" / "hf"
OUT = ROOT / "data" / "non_mango"
API = "https://datasets-server.huggingface.co/parquet?dataset="
HEADERS = {"User-Agent": "agrivision-dataset-downloader"}
MANGO = {"Mango", "Mango Red"}


def parquet_files(dataset: str, config: str, split: str) -> list[Path]:
    with urllib.request.urlopen(urllib.request.Request(API + dataset, headers=HEADERS), timeout=60) as r:
        files = [f for f in json.load(r)["parquet_files"] if f["config"] == config and f["split"] == split]
    out = []
    for f in files:
        path = CACHE / dataset.replace("/", "__") / config / split / f["filename"]
        if not path.exists() or path.stat().st_size != f["size"]:
            path.parent.mkdir(parents=True, exist_ok=True)
            print(f"downloading {dataset} {config}/{split}/{f['filename']} ({f['size'] / 1e6:.0f} MB)")
            tmp = path.with_suffix(".part")
            with urllib.request.urlopen(urllib.request.Request(f["url"], headers=HEADERS), timeout=120) as r, tmp.open("wb") as w:
                for chunk in iter(lambda: r.read(1 << 20), b""):
                    w.write(chunk)
            tmp.replace(path)
        out.append(path)
    return out


def rows(files: list[Path], columns: list[str]):
    for f in files:  # in batches, so a 450 MB file never sits in memory as Python objects
        for batch in pq.ParquetFile(f).iter_batches(columns=columns, batch_size=256):
            yield from batch.to_pylist()


def spread(items: list, n: int) -> list:
    """n items evenly spread over the list (consecutive Fruits-360 frames are near-identical)."""
    if len(items) <= n:
        return items
    step = len(items) / n
    return [items[int(i * step)] for i in range(n)]


def save(row_image: dict, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    img = Image.open(io.BytesIO(row_image["bytes"])).convert("RGB")
    img.thumbnail((640, 640))
    img.save(path, quality=90)


def safe(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9 _-]", "", name).strip()


def fruits360() -> None:
    ds = "PedroSampaio/fruits-360"
    with urllib.request.urlopen(urllib.request.Request(
            f"https://datasets-server.huggingface.co/info?dataset={ds}", headers=HEADERS), timeout=60) as r:
        names = json.load(r)["dataset_info"]["default"]["features"]["label"]["names"]
    for split, per_class, dest in (("train", 8, "train"), ("test", 3, "eval")):
        by_class = defaultdict(list)
        for i, row in enumerate(rows(parquet_files(ds, "default", split), ["label"])):
            by_class[row["label"]].append(i)
        keep = {i: c for c, idx in by_class.items() for i in spread(idx, per_class * (4 if names[c] in MANGO else 1))}
        for i, row in enumerate(rows(parquet_files(ds, "default", split), ["image", "label"])):
            if i in keep:
                name = names[row["label"]]
                source = "fruits360_mango" if name in MANGO else "fruits360"
                save(row["image"], OUT / dest / source / safe(name) / f"{split}_{i}.jpg")
    print("Fruits-360 done")


def plantvillage() -> None:
    files = parquet_files("geraldmc/plantvillage-full", "default", "train")
    by_host = defaultdict(lambda: defaultdict(list))  # host -> leaf_id -> row numbers
    for i, row in enumerate(rows(files, ["host", "leaf_id"])):
        by_host[row["host"]][row["leaf_id"]].append(i)
    keep = {}
    for host, leaves in by_host.items():
        ids = spread(sorted(leaves), 65)  # one photo per leaf, different leaves for training and checking
        for leaf in ids[:50]:
            keep[leaves[leaf][0]] = ("train", host)
        for leaf in ids[50:]:
            keep[leaves[leaf][0]] = ("eval", host)
    for i, row in enumerate(rows(files, ["image"])):
        if i in keep:
            dest, host = keep[i]
            save(row["image"], OUT / dest / "plantvillage" / safe(host) / f"{i}.jpg")
    print("PlantVillage done")


def medicinal() -> None:
    ds = "Project-AgML/medicinal_leaf_species_classification"
    with urllib.request.urlopen(urllib.request.Request(
            f"https://datasets-server.huggingface.co/info?dataset={ds}", headers=HEADERS), timeout=60) as r:
        names = json.load(r)["dataset_info"]["raw"]["features"]["label"]["names"]
    files = parquet_files(ds, "raw", "train")
    by_class = defaultdict(list)
    for i, row in enumerate(rows(files, ["label"])):
        by_class[row["label"]].append(i)
    keep = {}
    for c, idx in by_class.items():
        for j, i in enumerate(idx):
            keep[i] = ("eval" if j % 4 == 3 else "train", names[c])  # every 4th photo is kept for checking
    for i, row in enumerate(rows(files, ["image"])):
        dest, name = keep[i]
        save(row["image"], OUT / dest / "medicinal" / safe(name) / f"{i}.jpg")
    print("Medicinal leaves done")


if __name__ == "__main__":
    fruits360()
    plantvillage()
    medicinal()
    for dest in ("train", "eval"):
        for src in sorted((OUT / dest).iterdir()):
            print(dest, src.name, sum(1 for _ in src.rglob("*.jpg")), "photos")
