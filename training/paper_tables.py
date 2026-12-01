"""Fill in the AgriVision paper's Table VI (classification performance) and Table VII (functional
testing) from the saved test metrics and the functional test results.

    python training/paper_tables.py            # writes reports/paper_tables.md

Table VI uses web/models/<task>/metrics.json (held-out test sets). Table VII uses
reports/functional_test.json, written by tests/functional_test.py.
"""
from __future__ import annotations

import json
import statistics
from datetime import date

from common import REPORTS, WEB_MODELS

COLUMNS = [
    ("leaf", "Health: leaf (8 classes)"),
    ("fruit_disease", "Health: fruit (5 classes)"),
    ("ripeness", "Maturity (4 stages)"),
]


def macro(m: dict, key: str) -> float:
    return statistics.mean(m["per_class"][c][key] for c in m["classes"])


def table_vi() -> list[str]:
    ms = {t: json.loads((WEB_MODELS / t / "metrics.json").read_text(encoding="utf-8")) for t, _ in COLUMNS}
    rows = [
        ("Accuracy", lambda m: f"{m['test_accuracy']:.1%}"),
        ("Precision (macro)", lambda m: f"{macro(m, 'precision'):.3f}"),
        ("Recall (macro)", lambda m: f"{macro(m, 'recall'):.3f}"),
        ("F1-score (macro)", lambda m: f"{m['test_macro_f1']:.3f}"),
        ("Test images", lambda m: str(m["split"]["test"])),
    ]
    out = ["## Table VI. Classification Performance", "",
           "| Metric | " + " | ".join(h for _, h in COLUMNS) + " |",
           "|---|" + "---:|" * len(COLUMNS)]
    out += [f"| {name} | " + " | ".join(f(ms[t]) for t, _ in COLUMNS) + " |" for name, f in rows]
    out += ["",
            "Held-out test sets that the models never saw during training or model selection (70/15/15 split, grouped "
            "so augmented copies and near-duplicates stay on one side). Confusion matrices: "
            "`reports/<task>/confusion_matrix.png`.",
            "",
            "These are within-dataset results: each dataset's test photos come from the same sources as its training "
            "photos, so they are optimistic. On 203 carabao mangoes photographed at home (not verified by an "
            "agriculturist), the fruit-health model called only 4% Healthy at the 50% cutoff; the app therefore shows a "
            "fruit result below 75% confidence as \"Possibly …\" with a low-confidence warning (README). A field test "
            "on the team's own photos "
            "(`field_test/`) is needed for real-world accuracy.", ""]
    return out


def table_vii() -> list[str]:
    path = REPORTS / "functional_test.json"
    if not path.exists():
        return ["## Table VII. Functional Testing", "", "Run tests/functional_test.py first.", ""]
    r = json.loads(path.read_text(encoding="utf-8"))
    scans = r["scans"]
    fruit = [s for s in scans if s["mode"] == "fruit"]
    secs = [s["seconds"] for s in scans if s.get("seconds") is not None]
    rec_ok = all(any(t in s["recommendation_sections"] for t in ("Tips and suggested actions", "Maintenance tips"))
                 and "Preventive measures" in s["recommendation_sections"] for s in scans)
    harvest_ok = fruit and all(s.get("harvest") for s in fruit)
    gate = r.get("gate", [])
    pages = r.get("pages", {})
    layout_ok = not any(v["hscroll"] or v["overflowing"] or v["smallTargets"] or v["hiddenUnderNav"] for v in pages.values())
    st = lambda ok: "Passed" if ok else "Failed"  # noqa: E731
    cases = [
        ("Fruit and leaf scan", "Image captured",
         f"{len(scans)} photos loaded from the gallery ({len(fruit)} fruit, {len(scans) - len(fruit)} leaf); "
         f"live camera frame captured", st(len(scans) > 0 and "shutter_capture" in r)),
        ("Classification", "Result displayed",
         "; ".join(f"{s['result']} {s['confidence']}" for s in scans), st(all(s["result"] for s in scans))),
        ("Recommendations", "Guidance shown",
         "Preventive measures and tips/suggested actions (maintenance tips when healthy) shown for every scan",
         st(rec_ok)),
        ("Harvest estimate", "Estimate shown",
         "; ".join(f"{s['result']}: {s['harvest'].splitlines()[0]}" for s in fruit), st(harvest_ok)),
        ("Rescan", "New scan starts", f"'Scan again' opened #{r.get('rescan')}", st(bool(r.get("rescan")))),
        ("Not a mango / wrong mode", "Warning shown",
         "; ".join(f"{g['file']} in {g['mode']} mode: \"{g['notice']}\"" for g in gate), st(len(gate) == 2)),
    ]
    out = ["## Table VII. Functional Testing", "",
           "| Test case | Expected | Actual | Status |", "|---|---|---|---|"]
    out += [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in cases]
    out += ["",
            f"Response time (photo selected to result ready, including image preprocessing and classification): "
            f"median {statistics.median(secs):.1f} s, max {max(secs):.1f} s over {len(secs)} scans; the first scan of each "
            "type also loads its model.",
            "",
            f"Compatibility: {len(pages)} screen checks (widths 320, 360, 375, 390, 393, 412, 430, 480 and 768 px, "
            f"landscape 844x390, 150% text size): {'no' if layout_ok else 'some'} horizontal scrolling, overflow, small "
            "touch targets or content hidden behind the navigation bar. Console errors: "
            f"{len(r.get('console_errors', []))}.",
            "",
            "Tested in desktop Google Chrome with mobile emulation and a simulated camera, not on physical phones; "
            "response times on phones will be longer. The scanned photos come from the datasets (some may be training "
            "photos), so this table shows that each function works, not how accurate it is (see Table VI).", ""]
    return out


def main() -> None:
    text = "\n".join([f"# AgriVision paper tables (generated {date.today().isoformat()})", "",
                      "Generated by `training/paper_tables.py`. Numbering follows the paper.", ""]
                     + table_vi() + table_vii())
    (REPORTS / "paper_tables.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
