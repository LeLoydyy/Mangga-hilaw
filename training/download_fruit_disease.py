"""Download the MangoDHDS fruit-disease dataset from Mendeley Data into "Mango Fruit Disease/".

    python training/download_fruit_disease.py

MangoDHDS: A Dataset of Diseased and Healthy Mangoes of 1.5 K Images (CC BY 4.0).
Barhate, P.; Barhate, B.; Joshi, M. (2025). Mendeley Data, V1. doi:10.17632/b4nrw5hyyc.1

Every file is checked against the SHA-256 hash Mendeley publishes, and zip entries that
would land outside the target folder are refused. Only images are extracted.
"""
from __future__ import annotations

import hashlib
import json
import time
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

from common import IMG_EXT, ROOT

CACHE = ROOT / "data" / "downloads" / "mangodhds"  # raw files; ignored by git

DATASET = "b4nrw5hyyc"
VERSION = 1
DEST = ROOT / "Mango Fruit Disease"
# The file list is only included without a ?version= parameter (latest version), so the
# version is checked after the call instead.
API = f"https://data.mendeley.com/public-api/datasets/{DATASET}"
HEADERS = {"User-Agent": "agrivision-dataset-downloader", "Accept": "application/json"}


def fetch(url: str) -> bytes:
    with urllib.request.urlopen(urllib.request.Request(url, headers=HEADERS), timeout=120) as r:
        return r.read()


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def download(url: str, path: Path, expected: str, tries: int = 5) -> None:
    """Streams to disk, resuming a partial file after a dropped connection (Mendeley is slow)."""
    if path.exists() and sha256(path) == expected:
        print(f"{path.name}: already downloaded")
        return
    for attempt in range(1, tries + 1):
        have = path.stat().st_size if path.exists() else 0
        headers = dict(HEADERS, **({"Range": f"bytes={have}-"} if have else {}))
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60) as r:
                mode = "ab" if have and r.status == 206 else "wb"  # server may ignore Range
                with path.open(mode) as f:
                    for chunk in iter(lambda: r.read(1 << 16), b""):
                        f.write(chunk)
        except (urllib.error.URLError, ConnectionError, TimeoutError) as e:
            print(f"{path.name}: attempt {attempt} interrupted ({e}), retrying")
            time.sleep(3 * attempt)
            continue
        if sha256(path) == expected:
            print(f"{path.name}: downloaded")
            return
        path.unlink()  # complete but wrong: start over
    raise SystemExit(f"{path.name}: could not download a valid copy after {tries} tries. Run the script again.")


def main() -> None:
    meta = json.loads(fetch(API))
    if meta.get("version") != VERSION:
        raise SystemExit(f"Mendeley now serves version {meta.get('version')}, expected {VERSION}. Check what changed first.")
    DEST.mkdir(exist_ok=True)
    CACHE.mkdir(parents=True, exist_ok=True)
    for f in meta["files"]:
        name, details = f["filename"], f["content_details"]
        raw = CACHE / name
        download(details["download_url"], raw, details["sha256_hash"])
        if not name.lower().endswith(".zip"):
            (DEST / name).write_bytes(raw.read_bytes())  # README.txt, Labels.csv
            continue
        cls = Path(name).stem  # one zip per class, e.g. "Stem End Rot.zip"
        out = DEST / cls
        out.mkdir(exist_ok=True)
        n = 0
        with zipfile.ZipFile(raw) as z:
            for info in z.infolist():
                target = (out / Path(info.filename).name).resolve()
                if info.is_dir() or target.parent != out.resolve() or target.suffix.lower() not in IMG_EXT:
                    continue
                target.write_bytes(z.read(info))
                n += 1
        print(f"{name}: {n} images -> {out.relative_to(ROOT)}")
    lic = meta.get("data_licence", {})
    (DEST / "LICENSE.txt").write_text(
        f"{meta['name']}\nLicense: {lic.get('short_name')} ({lic.get('url')})\n"
        f"Source: https://data.mendeley.com/datasets/{DATASET}/{VERSION}\n"
        f"DOI: {meta['doi']['id']}\n"
        "Citation: Barhate, P.; Barhate, B.; Joshi, M. (2025). MangoDHDS: A Dataset of Diseased and "
        f"Healthy Mangoes of 1.5 K Images. Mendeley Data, V{VERSION}. doi:{meta['doi']['id']}\n"
        "Changes: none (images extracted from the per-class zip files as published).\n",
        encoding="utf-8")


if __name__ == "__main__":
    main()
