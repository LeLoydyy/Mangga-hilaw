"""Download Caltech-101 (CC BY 4.0) into data/caltech101/ for the "not a mango" check (task: gate).

    python training/download_other_images.py

Li, F.-F.; Andreeto, M.; Ranzato, M.; Perona, P. (2022). Caltech 101. CaltechDATA. doi:10.22002/D1.20086
"""
import io
import tarfile
import urllib.request
import zipfile

from common import CALTECH

URL = "https://data.caltech.edu/records/mzrjq-6wc02/files/caltech-101.zip"


def main() -> None:
    if CALTECH.exists():
        print(f"Already present: {CALTECH}")
        return
    CALTECH.parent.mkdir(parents=True, exist_ok=True)
    print("Downloading Caltech-101 (137 MB) ...")
    with urllib.request.urlopen(URL, timeout=300) as r:
        archive = zipfile.ZipFile(io.BytesIO(r.read()))
    inner = archive.read("caltech-101/101_ObjectCategories.tar.gz")
    with tarfile.open(fileobj=io.BytesIO(inner), mode="r:gz") as t:
        members = [m for m in t.getmembers() if m.isfile() and m.name.lower().endswith(".jpg")]
        t.extractall(CALTECH.parent, members=members, filter="data")
    print(f"Extracted {len(members)} images to {CALTECH}")


if __name__ == "__main__":
    main()
