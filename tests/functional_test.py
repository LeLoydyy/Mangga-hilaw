"""Functional, response-time and screen-size tests for the AgriVision web app (paper: Table VII).

Runs in desktop Google Chrome with mobile emulation (not on real phones), with a fake camera.
Scans use real photos from the repository's datasets, so results come from the actual models.

    pip install playwright pillow            # uses the installed Google Chrome, no browser download
    python serve.py --port 8765               # in another terminal
    python tests/functional_test.py http://localhost:8765 . reports/functional_test --fruit

The "not a mango" case needs Caltech-101 (python training/download_other_images.py).
Writes report.json and screenshots to the output folder.
"""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE, ROOT, OUT = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
FRUIT = "--fruit" in sys.argv
OUT.mkdir(parents=True, exist_ok=True)

LEAF_IMGS = [next((ROOT / "Mango Leaves Disease" / c).iterdir()) for c in ("Anthracnose", "Healthy", "Gall Midge")]
FRUIT_IMGS = sorted((ROOT / "Mango Fruits" / "Unripe" / "Unripe").glob("ripe1_*"))[:1] + \
             sorted((ROOT / "Mango Fruits" / "Unripe" / "Unripe").glob("unripe1_*"))[:1] +              [ROOT / "Mango Fruit Disease" / "Anthracnose" / "An8.jpg", ROOT / "Mango Fruit Disease" / "Stem End Rot" / "Se41.jpg"]

WIDTHS = [(320, 640), (360, 740), (375, 667), (390, 844), (393, 852), (412, 915), (430, 932), (480, 960), (768, 1024)]
PAGES = ["home", "scan", "scan/leaf", "scan/fruit", "history", "datasets", "about", "language"]

CHECK_JS = """
() => {
  const de = document.documentElement;
  const out = { hscroll: de.scrollWidth > window.innerWidth + 1, overflowing: [], smallTargets: [] };
  const vw = window.innerWidth;
  for (const el of document.querySelectorAll('main *, header *, nav *')) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden') continue;
    if ((r.right > vw + 1 || r.left < -1) && !el.closest('.table-wrap')) out.overflowing.push(el.tagName + '.' + el.className + ' ' + Math.round(r.left) + '..' + Math.round(r.right));
  }
  for (const el of document.querySelectorAll('a[href], button, label.btn, label.shutter, input[type=search], summary')) {
    const r = el.getBoundingClientRect();
    if (!r.width) continue;
    if (el.closest('.cite, .heat-fig, p.small, .table-wrap')) continue;  // inline text links
    if (r.height < 43.5 || r.width < 43.5) out.smallTargets.push((el.getAttribute('aria-label') || el.textContent.trim().slice(0, 30)) + ` ${Math.round(r.width)}x${Math.round(r.height)}`);
  }
  // content must not end up under the floating tab bar when scrolled to the bottom
  window.scrollTo(0, de.scrollHeight);
  const nav = document.querySelector('.tabbar').getBoundingClientRect();
  const kids = [...document.querySelectorAll('main > *')].filter((e) => e.getBoundingClientRect().height);
  const last = kids[kids.length - 1];
  out.lastBottom = last ? Math.round(last.getBoundingClientRect().bottom) : null;
  out.navTop = Math.round(nav.top);
  out.hiddenUnderNav = last ? last.getBoundingClientRect().bottom > nav.top + 1 : false;
  window.scrollTo(0, 0);
  return out;
}
"""


def main():
    report = {"console_errors": [], "pages": {}}
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", args=[
            "--use-fake-device-for-media-stream"])
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2,
                                  is_mobile=True, has_touch=True, permissions=["camera"])
        page = ctx.new_page()
        page.on("console", lambda m: m.type == "error" and report["console_errors"].append(m.text))
        page.on("pageerror", lambda e: report["console_errors"].append(f"pageerror: {e}"))

        # 1. Real scans through the gallery input (actual model output, no mock data).
        scans = [("leaf", LEAF_IMGS)] + ([("fruit", FRUIT_IMGS)] if FRUIT else [])
        result_ids = {}
        for mode, imgs in scans:
            for img in imgs:
                page.goto(f"{BASE}/#scan/{mode}")
                page.wait_for_selector("#pick", state="attached")
                page.set_input_files("#pick", str(img))
                page.wait_for_url("**/#result/*", timeout=60000)
                page.wait_for_selector(".result-head")
                rid = page.url.split("/")[-1]
                title = page.inner_text("#result-title")
                conf = page.inner_text(".confidence-row b")
                meta = page.inner_text(".result-head .meta")
                import re as _re
                secs = _re.search(r"analyzed in ([0-9.]+) s", meta)
                harvest = page.inner_text(".harvest .harvest-when") if page.locator(".harvest").count() else None
                page.click("a[href^='#recommend/']")
                page.wait_for_selector(".rec-head")
                rec_titles = page.locator("main .card-title").all_inner_texts()
                report.setdefault("scans", []).append({"mode": mode, "file": img.name, "result": title, "confidence": conf, "id": rid,
                    "seconds": float(secs.group(1)) if secs else None, "harvest": harvest, "recommendation_sections": rec_titles})
                result_ids.setdefault(mode, rid)

        # 1b. The "is this a mango?" check: a non-mango photo and a leaf in fruit mode.
        gate_cases = [("leaf", next((ROOT / "data/caltech101/101_ObjectCategories/airplanes").iterdir())),
                      ("fruit", LEAF_IMGS[0])]
        for mode, img in gate_cases:
            page.goto(f"{BASE}/#scan/{mode}")
            page.wait_for_selector("#pick", state="attached")
            page.set_input_files("#pick", str(img))
            page.wait_for_selector("#gateNotice", timeout=60000)
            entry = {"mode": mode, "file": img.name, "notice": page.inner_text("#gateTitle"),
                     "buttons": page.locator("#gateNotice button").all_inner_texts()}
            if mode == "fruit":
                page.click("[data-gate=switch]")
                page.wait_for_url("**/#result/*", timeout=60000)
                entry["after_switch"] = page.inner_text("#result-title")
            report.setdefault("gate", []).append(entry)

        # 1c. Rescan (paper FR8): "Scan again" on a result opens the scanner in the same mode.
        page.goto(f"{BASE}/#result/{result_ids['leaf']}")
        page.wait_for_selector(".result-head")
        page.click(".btn-row a[href^='#scan/']")
        page.wait_for_selector("#pick", state="attached")
        report["rescan"] = page.url.split("#")[-1]

        # 2. Live camera preview (fake device) and shutter capture.
        page.goto(f"{BASE}/#scan/leaf")
        page.wait_for_function("document.querySelector('#video')?.videoWidth > 0", timeout=15000)
        page.screenshot(path=str(OUT / "camera_live_390.png"))
        page.click("#shutter")
        page.wait_for_selector("#gateNotice, .result-head", timeout=60000)
        report["shutter_capture"] = page.inner_text("#gateTitle") if page.is_visible("#gateNotice") else page.inner_text("#result-title")

        # 3. Every page at every width.
        targets = PAGES + [f"result/{rid}" for rid in result_ids.values()] + [f"recommend/{rid}" for rid in result_ids.values()]
        for w, h in WIDTHS:
            page.set_viewport_size({"width": w, "height": h})
            for t in targets:
                page.goto(f"{BASE}/#{t}")
                page.wait_for_function("!document.querySelector('main').hasAttribute('aria-busy')")
                page.wait_for_timeout(250)
                res = page.evaluate(CHECK_JS)
                key = f"{t}@{w}"
                report["pages"][key] = res
                if w in (320, 390, 480) or t.startswith("result"):
                    name = t.replace("/", "_")
                    page.screenshot(path=str(OUT / f"{name}_{w}.png"), full_page=True)

        # 4. Landscape and large text.
        page.set_viewport_size({"width": 844, "height": 390})
        for t in ["home", "scan/leaf", f"result/{result_ids['leaf']}"]:
            page.goto(f"{BASE}/#{t}")
            page.wait_for_function("!document.querySelector('main').hasAttribute('aria-busy')")
            page.wait_for_timeout(250)
            report["pages"][f"{t}@landscape"] = page.evaluate(CHECK_JS)
            page.screenshot(path=str(OUT / f"landscape_{t.replace('/', '_')}.png"), full_page=True)
        page.set_viewport_size({"width": 360, "height": 740})
        for t in ["home", "scan/leaf", "history", f"result/{result_ids['leaf']}"]:
            page.goto(f"{BASE}/#{t}")
            page.wait_for_function("!document.querySelector('main').hasAttribute('aria-busy')")
            page.evaluate("document.documentElement.style.fontSize = '150%'")
            page.wait_for_timeout(250)
            report["pages"][f"{t}@360-text150"] = page.evaluate(CHECK_JS)
            page.screenshot(path=str(OUT / f"bigtext_{t.replace('/', '_')}.png"), full_page=True)
            page.evaluate("document.documentElement.style.fontSize = ''")

        # 4b. Language options: every screen in Filipino and Cebuano, with no untranslated text
        # (window.__i18n.missing) and no layout problems from the longer words.
        page.set_viewport_size({"width": 390, "height": 844})
        lang_targets = PAGES + [f"result/{rid}" for rid in result_ids.values()] + [f"recommend/{rid}" for rid in result_ids.values()]
        for code in ("fil", "ceb"):
            page.goto(f"{BASE}/#language")
            page.wait_for_selector(f"[data-lang={code}]")
            page.click(f"[data-lang={code}]")  # saves the choice and reloads
            page.wait_for_function(f"document.documentElement.lang === '{code}'")
            entry = {"html_lang": code, "header": page.inner_text(".brand small"),
                     "nav": page.locator(".tabbar a[data-tab] span").all_inner_texts(), "missing": [], "layout_problems": {}}
            for w, h in [(320, 640), (390, 844)]:
                page.set_viewport_size({"width": w, "height": h})
                for t in lang_targets:
                    page.goto(f"{BASE}/#{t}")
                    page.wait_for_function("!document.querySelector('main').hasAttribute('aria-busy')")
                    page.wait_for_timeout(200)
                    res = page.evaluate(CHECK_JS)
                    if res["hscroll"] or res["overflowing"] or res["smallTargets"] or res["hiddenUnderNav"]:
                        entry["layout_problems"][f"{t}@{w}"] = res
                    entry["missing"] += page.evaluate("[...window.__i18n.missing]")
                    if w == 320 and t.split("/")[0] in ("home", "scan", "result", "recommend", "language"):
                        page.screenshot(path=str(OUT / f"{code}_{t.replace('/', '_')}_{w}.png"), full_page=True)
            entry["missing"] = sorted(set(entry["missing"]))
            page.set_viewport_size({"width": 390, "height": 844})
            page.goto(f"{BASE}/#result/{result_ids['leaf']}")
            page.wait_for_selector(".result-head")
            entry["result_title"] = page.inner_text("#result-title")
            page.goto(f"{BASE}/#recommend/{result_ids['leaf']}")
            page.wait_for_selector(".rec-head")
            entry["recommendation_sections"] = page.locator("main .card-title").all_inner_texts()
            entry["draft_note"] = page.is_visible(".draft-note")
            page.goto(f"{BASE}/#scan/leaf")
            page.wait_for_selector("#pick", state="attached")
            page.set_input_files("#pick", str(gate_cases[0][1]))
            page.wait_for_selector("#gateNotice", timeout=60000)
            entry["gate_notice"] = page.inner_text("#gateTitle")
            report.setdefault("languages", {})[code] = entry
        # "Show in English" on the draft notice switches back.
        page.goto(f"{BASE}/#recommend/{result_ids['leaf']}")
        page.wait_for_selector(".draft-note button")
        page.click(".draft-note button")
        page.wait_for_function("document.documentElement.lang === 'en'")
        report["show_in_english"] = page.inner_text(".rec-head h1")

        # 5. Camera permission denied.
        ctx2 = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        p2 = ctx2.new_page()
        p2.on("pageerror", lambda e: report["console_errors"].append(f"pageerror(denied): {e}"))
        p2.goto(f"{BASE}/#scan/leaf")
        p2.wait_for_timeout(2500)
        report["camera_denied_message"] = p2.inner_text("#nocamText") if p2.is_visible("#nocamText") else None
        p2.screenshot(path=str(OUT / "camera_denied_390.png"))
        browser.close()

    import json as _json
    (OUT / "report.json").write_text(_json.dumps(report, indent=1))
    problems = {k: v for k, v in report["pages"].items()
                if v["hscroll"] or v["overflowing"] or v["smallTargets"] or v["hiddenUnderNav"]}
    print(json.dumps({k: v for k, v in report.items() if k != "pages"}, indent=1))
    print("pages checked:", len(report["pages"]), "with problems:", len(problems))
    print(json.dumps(problems, indent=1)[:6000])


main()
