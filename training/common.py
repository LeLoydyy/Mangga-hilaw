"""Shared dataset definitions for Agrivision training and auditing."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "kagglehub" / "datasets"
WEB_MODELS = ROOT / "web" / "models"
REPORTS = ROOT / "reports"

IMG_EXT = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

# Each task maps to one folder-per-class image directory from a Kaggle dataset.
TASKS = {
    "leaf": {
        "title": "Mango leaf disease",
        "kaggle": "aryashah2k/mango-leaf-disease-dataset",
        "dir": DATA / "aryashah2k" / "mango-leaf-disease-dataset" / "versions" / "1",
        "license": "CC BY-NC 4.0",
        "citation": (
            "Ali, S.; Ibrahim, M.; Ahmed, S. I.; Nadim, M.; Rahman, M. M.; Shejunti, M. M.; "
            "Jabid, T. (2022). MangoLeafBD Dataset. Mendeley Data, V1. doi:10.17632/hxsnvwty3r.1"
        ),
    },
    "fruit_grade": {
        "title": "Mango fruit quality grade",
        "kaggle": "saurabhshahane/mango-varieties-classification",
        "dir": DATA / "saurabhshahane" / "mango-varieties-classification" / "versions" / "9"
        / "Dataset" / "Grading_dataset",
        "license": "CC BY 4.0",
        "citation": (
            "Rizwan Iqbal, H. M.; Hakim, A. (2021). Mango Variety and Grading Dataset. "
            "Mendeley Data, V1. doi:10.17632/5mc3s86982.1"
        ),
    },
    "fruit_variety": {
        "title": "Mango fruit variety",
        "kaggle": "saurabhshahane/mango-varieties-classification",
        "dir": DATA / "saurabhshahane" / "mango-varieties-classification" / "versions" / "9"
        / "Dataset" / "Classification_dataset",
        "license": "CC BY 4.0",
        "citation": (
            "Rizwan Iqbal, H. M.; Hakim, A. (2021). Mango Variety and Grading Dataset. "
            "Mendeley Data, V1. doi:10.17632/5mc3s86982.1"
        ),
    },
}

_SUFFIXES = re.compile(r"(\s*\(Custom\)|\s*-\s*Copy|\s*\(\d+\))", re.IGNORECASE)


def source_key(path: Path) -> str:
    """Group key for a photo and its augmented copies.

    MangoLeafBD stores zoomed/rotated copies under the original camera filename plus
    suffixes such as " (Custom) (Custom)" or " - Copy - Copy". Stripping those suffixes
    recovers the original shot, so the split can keep every copy on the same side.
    """
    return _SUFFIXES.sub("", path.stem).strip().lower()


def list_images(task: str) -> tuple[list[str], list[tuple[Path, int]]]:
    root = TASKS[task]["dir"]
    if not root.exists():
        raise SystemExit(f"Dataset not found at {root}. Run: python training/download_datasets.py")
    classes = sorted(d.name for d in root.iterdir() if d.is_dir())
    items = [
        (p, i)
        for i, c in enumerate(classes)
        for p in sorted((root / c).iterdir())
        if p.suffix.lower() in IMG_EXT
    ]
    return classes, items
