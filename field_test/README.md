# Field test: checking Agrivision on our own photos

The accuracy on the Kaggle test set is optimistic: every class in those datasets was photographed
in a few sessions, so the test photos look almost exactly like the training photos. This folder is
for photos **we take ourselves**, which shows how the app does on real local mangoes.

## 1. Take the photos

- **How many:** aim for **20 per class**; at least 10. Healthy leaves and Class I/II fruit are
  easy to find, so get those first. A rare disease with only 3–5 photos is still worth including.
- **Who decides the label:** an agriculturist (Municipal/City Agriculture Office, DA, or a
  plant-pathology teacher) should confirm the disease or grade **before** the photo goes in a folder.
  Write down who confirmed it. If nobody is sure, leave the photo out.
- **How to shoot (main set):** one leaf or fruit, filling most of the frame, on a plain surface,
  in daylight. This matches how the app tells users to scan.
- **Different from the training data on purpose:** use several different phones, different days,
  different orchards, and different plain surfaces (paper, table, cardboard). Do not shoot all of a
  class in one sitting; that recreates the problem we are testing for.
- **Never edit or crop** the photos, and do not use photos from the internet or the Kaggle data.

## 2. Put each photo in the folder of its true class

```
field_test/leaf/Anthracnose/        field_test/fruit_grade/Extra_Class/   (no visible defects)
field_test/leaf/Bacterial Canker/   field_test/fruit_grade/Class_I/       (minor marks)
field_test/leaf/Cutting Weevil/     field_test/fruit_grade/Class_II/      (visible defects, bruises, rot)
field_test/leaf/Die Back/
field_test/leaf/Gall Midge/
field_test/leaf/Healthy/
field_test/leaf/Powdery Mildew/
field_test/leaf/Sooty Mould/

field_test/fruit_disease/Anthracnose/       field_test/fruit_disease/Scab/
field_test/fruit_disease/Bacterial Canker/  field_test/fruit_disease/Stem End Rot/
field_test/fruit_disease/Healthy/

field_test/ripeness/Unripe/        (hilaw: deep green)
field_test/ripeness/Early_ripe/    (manibalang: green, first yellow tint)
field_test/ripeness/Partly_ripe/   (halos hinog: yellow-green, softening)
field_test/ripeness/Ripe/          (hinog: mostly yellow, soft)
```

For ripeness the grower's own judgement (colour, softness, smell) is enough; an agriculturist
is not needed. Photograph the varieties sold locally, such as Carabao and Pico.

Folder names must stay exactly as they are. Empty folders are fine. Any image format a phone
makes (JPG, PNG) works; file names do not matter.

There are no variety folders: the variety model only knows 8 Pakistani varieties, so local
fruit (Carabao, Pico, ...) cannot be scored against it.

## 3. Run the evaluation

From the project folder:

```
.venv\Scripts\python training\evaluate_field.py
```

It writes `reports/field_test.md` with the accuracy, per-class results, a confusion matrix and
a list of wrong predictions. Each wrong prediction has a **heatmap** in `reports/field_test/`
showing what the model looked at (red = most influence). Red on the background instead of the
leaf or fruit means the model is using the surface as a shortcut.

## 4. Use the result honestly

- Report the field accuracy next to the Kaggle accuracy and explain the difference.
- If field accuracy is low, move most field photos into the training data, keep some aside as a
  new field test, and retrain (`training/train.py`). Never test on photos the model trained on.
