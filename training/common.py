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
    "gate": {
        "title": "Mango check (leaf / fruit / not a mango)",
        "kaggle": None,
        "source": ("Mango Leaves Disease/, Mango Fruit Disease/, Mango Fruits/, Caltech-101 (data.caltech.edu) and "
                   "two Roboflow Universe sets of real-world mango photos (Carabao Mango, Mango labeling), and other "
                   "fruits and leaves from Hugging Face (Fruits-360, PlantVillage, medicinal leaf species)"),
        "dir": ROOT,
        "download": "python training/download_other_images.py",
        "license": ("Mixed: MangoLeafBD CC BY-NC 4.0, MangoDHDS CC BY 4.0, Caltech-101 CC BY 4.0, "
                    "Roboflow sets CC BY 4.0, Fruits-360 MIT, PlantVillage CC0, medicinal leaves CC BY 4.0, "
                    "ripeness photos unknown"),
        "citation": (
            "Mango leaves: MangoLeafBD (Ali et al., 2022). Mango fruit: MangoDHDS (Barhate et al., 2025), the "
            "ripeness photos in Mango Fruits/, \"Carabao Mango\" (Roboflow Universe, mangosort/carabao-mango-d62cf, "
            "CC BY 4.0) and \"Mango labeling\" (Roboflow Universe, angelo-azote/mango-labeling-1zmtg v2, CC BY 4.0). "
            "Not a mango: Li, F.-F.; Andreeto, M.; Ranzato, M.; Perona, P. (2022). Caltech 101. CaltechDATA. "
            "doi:10.22002/D1.20086, plus orange photos found in Mango Fruits/Half-ripe/. Other fruits: Fruits-360 "
            "(Muresan & Oltean, 2018; Hugging Face PedroSampaio/fruits-360, MIT). Other leaves: PlantVillage "
            "(Hughes & Salathe, 2015; Hugging Face geraldmc/plantvillage-full, CC0) and medicinal leaf species "
            "(Hugging Face Project-AgML/medicinal_leaf_species_classification, CC BY 4.0)."
        ),
        "classes": ["Mango leaf", "Mango fruit", "Other"],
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
    """True class of a dataset image (its folder name, except for ripeness and gate)."""
    if task == "ripeness":
        return ripeness_class(path)
    if task == "gate":
        parts = path.parts
        return ("Mango leaf" if "Mango Leaves Disease" in parts
                else "Other" if ("101_ObjectCategories" in parts or _ORANGES.match(_ROBOFLOW.sub("", path.stem))
                                 or ("non_mango" in parts and "fruits360_mango" not in parts)
                                 or ("fruit_seg1_crops" in parts and "banana" in parts))
                else "Mango fruit")
    return path.parent.name


def list_ripeness() -> tuple[list[str], list[tuple[Path, int]]]:
    root = TASKS["ripeness"]["dir"]
    if not root.exists():
        raise SystemExit(f"Dataset not found at {root}.")
    classes = TASKS["ripeness"]["classes"]
    items = [(p, classes.index(c)) for p in sorted(root.rglob("*"))
             if p.suffix.lower() in IMG_EXT and (c := ripeness_class(p))]
    return classes, items


CALTECH = ROOT / "data" / "caltech101" / "101_ObjectCategories"
# Roboflow Universe exports (YOLO format; only the images are used), unzipped into data/downloads/user/:
#   carabao-mango  https://universe.roboflow.com/mangosort/carabao-mango-d62cf  (435 carabao mangoes)
#   mango-labeling https://universe.roboflow.com/angelo-azote/mango-labeling-1zmtg  (mangoes held at a market)
LOCAL = ROOT / "data" / "downloads" / "user"
LOCAL_FRUIT = [("carabao-mango", 435), ("mango-labeling", 900)]
# Other fruits and other plants' leaves, so a lansones or a guava leaf is "not a mango"
# (training/download_non_mango.py). Fruits-360's own mango photos count as "Mango fruit".
NON_MANGO = ROOT / "data" / "non_mango" / "train"
# Single fruits cut from FRUIT SEG1 piles (training/crop_fruit_seg1.py): rotten, cut and red mangoes are
# still mangoes; the bananas are not.
SEG1 = ROOT / "data" / "fruit_seg1_crops" / "train"
EXTRA_LEAVES_PER_CLASS = 100  # more mango leaves, to balance the extra non-mango leaves
_ORANGES = re.compile(r"^(blackspot|canker|fresh|Screen)")  # orange photos mislabelled as half-ripe mango


def list_gate() -> tuple[list[str], list[tuple[Path, int]]]:
    """Fixed sample: ~1,200 mango leaves, ~1,200 mango fruits, ~1,440 other photos."""
    import random

    if not CALTECH.exists():
        raise SystemExit(f"Caltech-101 not found at {CALTECH}. Run: {TASKS['gate']['download']}")
    rng = random.Random(42)
    pick = lambda paths, n: rng.sample(sorted(paths), min(n, len(paths)))  # noqa: E731
    imgs = lambda d: [p for p in d.iterdir() if p.suffix.lower() in IMG_EXT]  # noqa: E731
    leaf = [p for d in sorted((ROOT / "Mango Leaves Disease").iterdir()) if d.is_dir() for p in pick(imgs(d), 150)]
    fruit = [p for d in sorted(TASKS["fruit_disease"]["dir"].iterdir()) if d.is_dir() for p in pick(imgs(d), 120)]
    _, ripe = list_ripeness()
    for c in range(4):
        fruit += pick([p for p, k in ripe if k == c], 150)
    other = [p for d in sorted(CALTECH.iterdir()) if d.is_dir() and d.name != "Faces_easy" for p in pick(imgs(d), 14)]
    other += sorted(p for p in (ROOT / "Mango Fruits" / "Half-ripe").rglob("*")
                    if p.suffix.lower() in IMG_EXT and _ORANGES.match(_ROBOFLOW.sub("", p.stem)))
    # Real-world mango fruit photos (local carabao on plain surfaces; mangoes held in a hand at a market),
    # one copy per original photo. Sampled with their own random generator so the photos above stay the
    # same as before they were added. Missing folders are skipped.
    rng2 = random.Random(43)
    for name, n in LOCAL_FRUIT:
        folder = LOCAL / name
        if not folder.exists():
            print(f"note: {folder} not found, training the mango check without it")
            continue
        firsts = {}
        for p in sorted(folder.rglob("images/*")):
            if p.suffix.lower() in IMG_EXT:
                firsts.setdefault(source_key(p), p)
        fruit += rng2.sample(sorted(firsts.values()), min(n, len(firsts)))
    if NON_MANGO.exists():
        jpgs = lambda d: sorted(d.rglob("*.jpg")) if d.exists() else []  # noqa: E731
        fruit += jpgs(NON_MANGO / "fruits360_mango") + jpgs(SEG1 / "mango")
        other += jpgs(SEG1 / "banana")
        other += jpgs(NON_MANGO / "fruits360") + jpgs(NON_MANGO / "plantvillage")
        medicinal = jpgs(NON_MANGO / "medicinal")
        other += rng2.sample(medicinal, min(400, len(medicinal)))
        taken = set(leaf)
        for d in sorted((ROOT / "Mango Leaves Disease").iterdir()):
            if d.is_dir():
                leaf += rng2.sample(sorted(p for p in imgs(d) if p not in taken), EXTRA_LEAVES_PER_CLASS)
    else:
        print(f"note: {NON_MANGO} not found (run training/download_non_mango.py); training without other fruits and leaves")
    classes = TASKS["gate"]["classes"]
    return classes, [(p, 0) for p in leaf] + [(p, 1) for p in fruit] + [(p, 2) for p in other]


def list_images(task: str) -> tuple[list[str], list[tuple[Path, int]]]:
    if task == "ripeness":
        return list_ripeness()
    if task == "gate":
        return list_gate()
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
