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
    "fruit_disease": {
        "title": "Mango fruit disease",
        "kaggle": None,
        "source": "https://data.mendeley.com/datasets/b4nrw5hyyc/1 (MangoDHDS)",
        "dir": ROOT / "Mango Fruit Disease",
        "download": "python training/download_fruit_disease.py",
        "license": "CC BY 4.0",
        "citation": (
            "Barhate, P.; Barhate, B.; Joshi, M. (2025). MangoDHDS: A Dataset of Diseased and Healthy "
            "Mangoes of 1.5 K Images. Mendeley Data, V1. doi:10.17632/b4nrw5hyyc.1"
        ),
    },
    "ripeness": {
        "title": "Mango fruit ripeness",
        "kaggle": None,
        "source": "Mango Fruits/ folder in this repository (Roboflow export)",
        "dir": ROOT / "Mango Fruits",
        "license": "Unknown (original source not recorded)",
        "citation": (
            "Roboflow export bundled in this repository under Mango Fruits/. The original dataset "
            "and its license are not recorded; find and cite them before publishing."
        ),
        # Labels come from the file name, not the folder: see list_ripeness().
        "classes": ["Unripe", "Early_ripe", "Partly_ripe", "Ripe"],
    },
}

# Ripeness stage encoded in the original file names of the clean single-mango photo set
# (one mango on white paper). The Mango Fruits/ folders mix these stages together and also
# contain collages, oranges, apples and bananas, so the folder names are not used as labels.
_STAGE = re.compile(r"^(unripe|ER|PR|ripe)(\d+)$")
_STAGE_CLASS = {"unripe": "Unripe", "ER": "Early_ripe", "PR": "Partly_ripe", "ripe": "Ripe"}

# Roboflow export suffix: "ER100_jpg.rf.<hash>" is a copy of the original photo "ER100".
_ROBOFLOW = re.compile(r"_(jpe?g|png|webp)\.rf\.[0-9a-f]+$", re.IGNORECASE)
_SUFFIXES = re.compile(r"(\s*\(Custom\)|\s*-\s*Copy|\s*\(\d+\))", re.IGNORECASE)


def source_key(path: Path) -> str:
    """Group key for a photo and its augmented copies.

    MangoLeafBD stores zoomed/rotated copies under the original camera filename plus
    suffixes such as " (Custom) (Custom)" or " - Copy - Copy". Stripping those suffixes
    recovers the original shot, so the split can keep every copy on the same side.
    Roboflow exports add "_jpg.rf.<hash>" to the original name; that is stripped too.
    """
    return _SUFFIXES.sub("", _ROBOFLOW.sub("", path.stem)).strip().lower()


def ripeness_class(path: Path) -> str | None:
    """Ripeness class from the original file name, or None if the photo is not in the clean set."""
    m = _STAGE.match(_ROBOFLOW.sub("", path.stem))
    return _STAGE_CLASS[m.group(1)] if m else None


def class_of(task: str, path: Path) -> str:
    """True class of a dataset image (its folder name, except for ripeness)."""
    return ripeness_class(path) if task == "ripeness" else path.parent.name


def list_ripeness() -> tuple[list[str], list[tuple[Path, int]]]:
    root = TASKS["ripeness"]["dir"]
    if not root.exists():
        raise SystemExit(f"Dataset not found at {root}.")
    classes = TASKS["ripeness"]["classes"]
    items = [(p, classes.index(c)) for p in sorted(root.rglob("*"))
             if p.suffix.lower() in IMG_EXT and (c := ripeness_class(p))]
    return classes, items


def list_images(task: str) -> tuple[list[str], list[tuple[Path, int]]]:
    if task == "ripeness":
        return list_ripeness()
    root = TASKS[task]["dir"]
    if not root.exists():
        how = TASKS[task].get("download", "python training/download_datasets.py")
        raise SystemExit(f"Dataset not found at {root}. Run: {how}")
    classes = sorted(d.name for d in root.iterdir() if d.is_dir())
    items = [
        (p, i)
        for i, c in enumerate(classes)
        for p in sorted((root / c).iterdir())
        if p.suffix.lower() in IMG_EXT
    ]
    return classes, items
