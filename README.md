# Agrivision: Mango Fruit and Leaf Health Monitoring System

A mobile web app (PWA) that checks the health of mango **leaves** and **fruits** from a phone photo.
The AI models run **inside the phone's browser**, so the app works offline and photos never leave the device.

| Scan | What the app reports |
|---|---|
| **Leaf** | Healthy, or one of 7 problems: Anthracnose, Bacterial Canker, Cutting Weevil, Die Back, Gall Midge, Powdery Mildew, Sooty Mould. Includes cause, symptoms and recommended actions. |
| **Fruit** | Healthy, or one of 4 diseases: **Anthracnose**, **Bacterial Canker**, **Scab**, **Stem End Rot**, with cause, symptoms and recommended actions. Ripeness stage: **Unripe (hilaw)**, **Early ripe (manibalang)**, **Partly ripe (halos hinog)**, **Ripe (hinog)**, with handling advice. Quality grade based on visible skin defects: **Extra Class** (excellent), **Class I** (good, minor marks), **Class II** (visible defects/damage). Variety is not identified (see Limitations). |
| **Any photo** | A quick "is this a mango?" check first: if the photo clearly is not a mango leaf or fruit, or is a leaf in fruit mode (or the reverse), the app says so and offers to retake, switch mode or analyze anyway. |

Other features: live camera or gallery upload, confidence score with an "unsure, please retake" guard,
on-device scan history with a monitoring summary, a **Datasets** page showing sources, class counts,
data-quality checks and test metrics, and installable to the home screen.

The interface uses a fluted-glass look (dark reeded-glass background, cream frosted-glass cards, mango-yellow
accents). It is responsive from 320 px phones up to tablets, follows the phone's text-size setting, respects
notches and gesture bars, and falls back to solid panels on low-end phones or when "reduce transparency" is on.

---

## Datasets

| Model | Kaggle dataset | Classes | Images | License |
|---|---|---|---:|---|
| Leaf disease | [aryashah2k/mango-leaf-disease-dataset](https://www.kaggle.com/datasets/aryashah2k/mango-leaf-disease-dataset) (MangoLeafBD) | 8 (7 diseases/pests + Healthy), 500 each | 4,000 | CC BY-NC 4.0 |
| Fruit grade | [saurabhshahane/mango-varieties-classification](https://www.kaggle.com/datasets/saurabhshahane/mango-varieties-classification), `Grading_dataset/` | Extra_Class, Class_I, Class_II, 200 each | 600 | CC BY 4.0 |
| Fruit variety | same dataset, `Classification_dataset/` | 8 Pakistani varieties, 200 each | 1,600 | CC BY 4.0 |
| Fruit disease | [MangoDHDS](https://data.mendeley.com/datasets/b4nrw5hyyc/1) (Mendeley Data), in `Mango Fruit Disease/` | 5 (4 diseases + Healthy), 300 each | 1,500 | CC BY 4.0 |
| Mango check | Samples of the leaf, fruit-disease and ripeness photos, plus [Caltech-101](https://data.caltech.edu/records/mzrjq-6wc02) (not-a-mango examples, CC BY 4.0) and 44 orange photos from `Mango Fruits/` | 3 (Mango leaf, Mango fruit, Other) | about 3,860 | mixed (see each source) |
| Fruit ripeness | `Mango Fruits/` in this repository (Roboflow export) | 4 stages: Unripe 206, Early ripe 200, Partly ripe 158, Ripe 204 distinct photos | 1,386 files (768 distinct photos) | **Unknown: source not recorded** |

**About the ripeness photos (`Mango Fruits/`):** the folder names are not reliable labels. The folders mix
ripeness stages together and also contain collages, oranges, apples and bananas. Only the clean set of single
mangoes on white paper is used, labelled by its original file names (`unripe…`, `ER…` = early ripe,
`PR…` = partly ripe, `ripe…`), which the audit confirmed never conflict across stages. "Early ripe" and
"Partly ripe" are a reading of those codes. Find the original dataset and its license and add the citation
before publishing.

**Note about the fruit grade/variety dataset:** it does **not** contain fruit-disease labels. It has variety
labels and quality-grade labels (Extra Class / Class I / Class II, which follow the Codex mango standard).
Its quality grade (Class II = visible defects such as dark patches, bruises or rot) is shown next to the
fruit-disease result, which comes from the separate MangoDHDS model.

### Dataset audit

`training/audit_datasets.py` checks every image before training. Full report: [reports/dataset_audit.md](reports/dataset_audit.md).

| Check | Leaf | Fruit grade | Fruit variety |
|---|---|---|---|
| Corrupt/unreadable files | 0 | 0 | 0 |
| Class balance | 500 per class | 200 per class | 200 per class |
| Augmented copies (same photo, zoomed/rotated) | 301 | 0 | 0 |
| Exact duplicate files | 21 sets, same class | 0 | 0 |
| Near-duplicate pairs (orientation-invariant hash) | 286, all within the same class | 0 | 6, within the same class |
| Near-duplicates across different classes (label conflicts) | 0 | 0 | 0 |
| Shooting sessions per class (photos < 60 s apart) | 5–31, over 1–3 days | 2–7, 1 day | 1–3, 1 day |

**Why this matters:** MangoLeafBD's authors say only about 1,800 of the 4,000 leaf images are distinct leaves;
the rest were made by zooming and rotating. If a leaf and its rotated copy land in both the training and test sets, test
accuracy is inflated. Agrivision's split **groups every photo with its copies and near-duplicates** (by filename
and by perceptual hash) and keeps each group in a single split. The exact file list for every split is saved in
`reports/<task>/split.json` so results can be reproduced and checked.

---

## Models and results

Transfer learning on **MobileNetV3-Large** (ImageNet weights), 224×224 input, stratified and grouped
70 / 15 / 15 train / validation / test split, seed 42. Training ran the head for 4 epochs, then fine-tuned the
whole network for 8 epochs, keeping the best validation checkpoint. Test-set numbers are from images the model
never saw during training or model selection.

| Model | Test images | Test accuracy | Macro F1 | Model size |
|---|---:|---:|---:|---:|
| Leaf disease (8 classes) | 599 | **100.0%** | 1.000 | 16.8 MB |
| Fruit grade (3 classes) | 90 | **86.7%** | 0.868 | 16.8 MB |
| Fruit variety (8 classes) | 240 | **99.2%** | 0.992 | 16.8 MB |
| Fruit disease (5 classes) | 225 | **93.3%** | 0.932 | 16.8 MB |
| Mango check (leaf / fruit / other) | 576 | **100%** | 1.000 | 16.8 MB |
| Fruit ripeness (4 stages) | 204 | **98.0%** | 0.975 | 16.8 MB |

In-browser inference takes about 60–100 ms per photo (measured in desktop Chrome).

### How to read these numbers (important)

These scores are **within-dataset** results and are optimistic. The audit found that each class was
photographed in only a few continuous shooting sessions over 1–3 days. For example, all 200 "Dosehri" fruits were
shot in one continuous session, and "Healthy" leaves in 5 sessions on one day. A test photo therefore almost
always has a training photo of the same class taken minutes earlier, with the same background, light and camera.
This was checked directly: only 1 of the 599 leaf test images has no training photo within 2 minutes of it.
No split of these datasets can remove that, because each class *is* essentially one session.

The model may partly be learning "which session was this" (background, lighting) rather than the disease itself.
The honest measure of real-world performance is a **field test** on photos the team takes itself (see below).
Fruit disease: Bacterial Canker is the weakest class (76% recall); most misses are called Scab, which also shows brown
spots on green fruit. Fruit grading (86.7%) is the hardest task: Class I vs Extra Class depends on small marks, and even
human graders disagree on borderline fruit.

### Check on Philippine mangoes photographed at home (fruit disease)

The fruit-disease model was also run on 226 carabao mangoes from the
[Defect Detection Thesis](https://universe.roboflow.com/shiloh-tucxz/defect-detection-thesis-ethw3) dataset
(CC BY 4.0): the uploaders' own phone photos on plates, stoves and in crates, one fruit per photo, cropped to the
labelled box. Labels there are "Defective / Not Defective" by another student team, not verified by an
agriculturist, so this is a rough check and not the field test.

| Confidence cutoff for a result | Healthy (not defective) fruit given a disease name | MangoDHDS test photos still given a result | Accuracy of those |
|---|---:|---:|---:|
| 50% | 40% | 99% | 94% |
| **75% (used by the app)** | **4%** | **88%** | **96%** |

At home the model almost never recognised a healthy mango (MangoDHDS is all close-ups on white).
Retraining with the fruit cut out and pasted onto generated backgrounds (`training/backgrounds.py`,
`--bg-prob 0.4`) did not fix it: Healthy at the 50% cutoff rose from 4% to 9%, but false disease names at the
app's 75% cutoff rose from 4% to 7% and test accuracy fell from 93.3% to 92.9%, so the shipped model is
trained without it. The gap is lighting, cameras and local fruit, not only the background.
Rerun the check with `python training/check_home_photos.py <folder of the Roboflow COCO export>`. The app
therefore names a fruit disease only at 75% confidence or more, and otherwise asks for a retake on a plain
background. Real-world fruit-disease accuracy needs local training photos; see the field test below.

### Mango check: choosing the cutoff

The mango check is easy on its own test photos (100%), so its cutoff was chosen on photos it never saw:

| Cutoff | Real mango photos wrongly stopped (carabao at home, web screenshots, FRUIT SEG1) | Unseen Caltech-101 photos caught |
|---|---:|---:|
| 60% | 23-38% | 100% |
| 75% | 11-24% | 99% |
| **90% (used by the app)** | **2-3%** | **90%** |

At 90%, 96-98% of the carabao home photos pass straight through; the rest can still be analyzed with
"Analyze anyway".

### Where the model looks (Grad-CAM heatmaps)

Every model also outputs a **Grad-CAM heatmap**: a map of which parts of the photo pushed the model
toward its answer. The app shows it on every result ("Where the AI looked"), and the Datasets page shows
a sheet of heatmaps on held-out test photos (`reports/<task>/heatmaps.png`).

The heatmap is computed inside the ONNX model as a second output, so it needs no retraining and adds
under 2 KB to each model. `training/heatmap.py` adds it to existing models and checks it against PyTorch's
own Grad-CAM (difference below 1e-6); `train.py` adds it automatically when a model is retrained.

What the test-photo heatmaps show: for most leaf classes and for fruit Class II the strongest areas are
on the spots, lesions and defects. For **Bacterial Canker** much of the heat falls on the grey textured
surface the canker photos were taken on, which suggests the model partly recognises the photo background
for that class. The field test is the way to find out how much this matters.

### Field test with your own photos

1. Photograph local mango leaves/fruits whose condition you know, confirmed by an agriculturist if possible.
   `field_test/README.md` explains how many photos to take and how.
2. Put them in the class folders that are already created, for example `field_test/leaf/Anthracnose/`,
   `field_test/leaf/Healthy/`, or `field_test/fruit_grade/Class_II/`.
3. Run `python training/evaluate_field.py`. It writes `reports/field_test.md` with accuracy, a confusion
   matrix and the list of misclassified photos, each with a heatmap in `reports/field_test/`.

Even 10–20 photos per class give a far more realistic accuracy figure than the Kaggle test split.
If field accuracy is low, add the team's photos to the training data and retrain.

Per-class precision/recall, confusion matrices (`confusion_matrix.png`) and training logs are in `reports/<task>/`,
and are also shown on the app's **Datasets** page.

---

## Project structure

```
MangaHilaw/
├── web/                     ← the mobile web app (static files, deploy this folder)
│   ├── index.html
│   ├── css/app.css
│   ├── js/app.js            views, routing, result interpretation
│   ├── js/ui.js             reusable interface components (cards, badges, viewfinder, ...)
│   ├── js/classifier.js     image preprocessing + ONNX inference
│   ├── js/camera.js         live camera / photo upload
│   ├── js/history.js        on-device history (IndexedDB)
│   ├── js/knowledge.js      disease/grade descriptions and recommendations
│   ├── models/<task>/       model.onnx, labels.json, metrics.json
│   ├── data/datasets.json   dataset audit shown in the app
│   ├── vendor/ort/          ONNX Runtime Web (bundled for offline use)
│   ├── sw.js                service worker (offline cache)
│   └── manifest.webmanifest
├── training/
│   ├── download_datasets.py
│   ├── audit_datasets.py
│   ├── train.py
│   ├── evaluate_field.py    accuracy on your own photos (field_test/)
│   ├── heatmap.py           Grad-CAM heatmaps: add to models, report sheets
│   ├── common.py
│   └── requirements.txt
├── field_test/              the team's own labelled photos (see field_test/README.md)
├── reports/                 audit + metrics + confusion matrices + heatmaps + split lists
└── serve.py                 local dev server
```

## Running it

### 1. Run the app (models are already trained and included)

```bash
python serve.py
```

Open http://localhost:8000. To try it on a phone, connect the phone to the same Wi-Fi and open the
"Phone" address the server prints. Over plain HTTP, phones block the live camera preview, so the app shows a
**Take photo** button that opens the phone's camera app instead. Deploy to HTTPS for the live preview.

### 2. Deploy (HTTPS, free)

The `web/` folder is fully static. Any of these works:
- **Netlify Drop:** drag the `web` folder onto https://app.netlify.com/drop
- **Cloudflare Pages:** upload the `web` folder, or set the output directory to `web`
- **GitHub Pages / Vercel:** also work, but they ignore `web/_headers`, so scans run on one CPU thread (slower)

`web/_headers` turns on cross-origin isolation on Netlify and Cloudflare Pages, which lets the AI use
several CPU threads, the same as `serve.py` does locally.

After retraining a model, bump `VERSION` in `web/sw.js` so installed phones download the new model.

### 3. Re-train the models (optional)

```bash
python -m venv .venv
.venv\Scripts\activate            # Windows  (macOS/Linux: source .venv/bin/activate)
pip install -r training/requirements.txt --extra-index-url https://download.pytorch.org/whl/cpu

python training/download_datasets.py     # downloads both Kaggle datasets into data/
python training/audit_datasets.py        # writes reports/dataset_audit.md
python training/train.py --task leaf
python training/train.py --task fruit_grade
python training/train.py --task fruit_variety
python training/train.py --task ripeness       # uses Mango Fruits/ from this repository, no download
python training/download_fruit_disease.py      # MangoDHDS from Mendeley Data (slow server; resumes if interrupted)
python training/train.py --task fruit_disease
python training/download_other_images.py      # Caltech-101 for the mango check
python training/train.py --task gate --bg-prob 0.4
```

A normal CPU is enough (about 45 minutes for all three on a 6-core i5). Each run writes the model into
`web/models/<task>/` and its report into `reports/<task>/`.

---

## Limitations

- Training photos are **single leaves/fruits on plain backgrounds**. Photos of whole trees or cluttered
  backgrounds are less reliable, so the app tells users to photograph one leaf or fruit on a plain surface.
- The fruit disease model knows 4 diseases from Indian mangoes photographed close-up on white backgrounds, and
  does poorly on everyday photos (see the check on Philippine mangoes above), so it only answers above 75% confidence. Other
  problems (bruises, sunburn, fruit fly damage) may be reported as the closest of these. Anthracnose and Stem End
  Rot photos are mostly ripe yellow fruit while Scab and Bacterial Canker are mostly green, so the model may partly
  use skin colour; the field test shows how much this matters.
- Ripeness is judged from skin colour, and every ripeness photo was taken in the same white-paper setup, so the
  98% test score is optimistic. Varieties that stay green when ripe can be rated less ripe than they are.
- Variety is not identified in scans: the only variety dataset has 8 Pakistani varieties (no Carabao, Pico or other
  Philippine ones). The model is kept on the Datasets page; it returns once local variety photos exist.
- The mango check catches obvious non-mango photos (objects, animals, other fruit such as oranges), not every case.
- The old variety model knows only 8 Pakistani varieties. Philippine varieties (Carabao, Pico, etc.) are not in the
  data, so the app presents the variety as a "closest match" only.
- The model has no "not a mango" class. The confidence threshold (50%) catches many off-topic photos, but not all.
- Results support decisions; they do not replace an agriculturist's diagnosis.

## Credits and citations

- Ali, S.; Ibrahim, M.; Ahmed, S. I.; Nadim, M.; Rahman, M. M.; Shejunti, M. M.; Jabid, T. (2022).
  *MangoLeafBD Dataset.* Mendeley Data, V1. doi:10.17632/hxsnvwty3r.1 (Kaggle mirror by Arya Shah)
- Barhate, P.; Barhate, B.; Joshi, M. (2025). *MangoDHDS: A Dataset of Diseased and Healthy Mangoes of 1.5 K Images.*
  Mendeley Data, V1. doi:10.17632/b4nrw5hyyc.1 (CC BY 4.0)
- Rizwan Iqbal, H. M.; Hakim, A. (2021). *Mango Variety and Grading Dataset.* Mendeley Data, V1.
  doi:10.17632/5mc3s86982.1 (Kaggle mirror by Saurabh Shahane)
- Li, F.-F.; Andreeto, M.; Ranzato, M.; Perona, P. (2022). *Caltech 101.* CaltechDATA. doi:10.22002/D1.20086 (CC BY 4.0)
- Home photos for the rough real-world check: "Defect Detection Thesis" by shiloh on Roboflow Universe (CC BY 4.0),
  not included in this repository.
- MobileNetV3 (Howard et al., 2019) via torchvision; ONNX Runtime Web (MIT License).

The leaf dataset is **CC BY-NC 4.0 (non-commercial)**. Agrivision is fine as a school project, but a commercial
release would need a different leaf dataset or the authors' permission.
