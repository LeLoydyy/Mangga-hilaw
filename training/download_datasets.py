"""Download both Kaggle datasets into ./data (public datasets, no API key needed).

The ripeness photos are already in the repository (Mango Fruits/), so they are not downloaded."""
import os

from common import DATA, TASKS

os.environ.setdefault("KAGGLEHUB_CACHE", str(DATA.parent))

import kagglehub  # noqa: E402  (must import after setting the cache dir)

for ref in sorted({t["kaggle"] for t in TASKS.values() if t["kaggle"]}):
    print(ref, "->", kagglehub.dataset_download(ref))
