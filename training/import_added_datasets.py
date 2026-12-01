"""Prepare the supplied leaf and SenMangoFruitDDS archives for training."""

import argparse
from io import BytesIO
from pathlib import Path, PurePosixPath
from zipfile import ZipFile

from PIL import Image, ImageOps

from common import IMG_EXT, ROOT


def prepare(archive, prefix, task, labels):
    destination = ROOT / "data" / "added_datasets" / task
    imported = set()
    with ZipFile(archive) as source:
        for member in source.infolist():
            parts = PurePosixPath(member.filename).parts
            if member.is_dir() or len(parts) != len(prefix) + 2 or parts[:-2] != prefix:
                continue
            folder, filename = parts[-2:]
            if folder not in labels or Path(filename).suffix.lower() not in IMG_EXT:
                continue
            path = destination / labels[folder] / Path(filename).with_suffix(".jpg").name
            if path in imported:
                raise ValueError(f"Multiple archive entries map to {path}")
            with Image.open(BytesIO(source.read(member))) as image:
                prepared = ImageOps.exif_transpose(image).convert("RGB")
                prepared.thumbnail((640, 640))
                path.parent.mkdir(parents=True, exist_ok=True)
                prepared.save(path, quality=93)
            imported.add(path)
    if not imported:
        raise ValueError(f"No matching images in {archive}")
    print(f"{task}: {len(imported)} images in {destination}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--leaf", type=Path, required=True)
    parser.add_argument("--fruit", type=Path, required=True)
    args = parser.parse_args()
    prepare(args.leaf, ("Mango_Leaf_Dataset",), "leaf_binary",
            {"Healthy": "Healthy", "Diseased": "Diseased"})
    prepare(args.fruit, ("MangoFruitDDS", "SenMangoFruitDDS_original"), "fruit_disease_expanded",
            {"Healthy": "Healthy", "Anthracnose": "Anthracnose", "Alternaria": "Alternaria",
             "Black Mould Rot": "Black Mould Rot", "Stem end Rot": "Stem End Rot"})
