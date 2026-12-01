import { classify, heatmapImage, loadModel, onDownloadProgress } from './classifier.js';
import { cameraSupported, captureFrame, fileToImage, startCamera, stopCamera, thumbnail } from './camera.js';
import { allScans, clearScans, deleteScan, getScan, saveScan } from './history.js';
import { DRAFT, LANG, LANGUAGES, setLanguage, t } from './i18n.js';
import {
  CHEMICAL_NOTE, FRUIT_DISEASE, GRADE, HARVEST, LEAF, MATURITY_CHECKS, RIPENESS, SOURCES, STATUS_TEXT, VARIETY,
} from './knowledge.js';
import {
  cameraControls, cameraViewfinder, cardTitle, detectionResultCard, emptyState, errorState, esc, fmtDate, foldCard, gateNotice,
  glassCard, icon, listCard, loadingState, monitoringSummary, pct, recentScanItem, scanActionCard, scannerModeToggle, segmented,
  statusBadge,
} from './ui.js';

// Every scan names its most likely result, with a confidence level that changes the wording:
// below UNSURE "Possibly X" (low), up to CONFIDENT "Likely X" (medium), above that just "X" (high).
// Low-confidence results also ask for a retake and a check before any chemical is used.
const UNSURE = 0.5;
const CONFIDENT = 0.75;
// The fruit-disease model was trained only on close-ups on white backgrounds. On 203 healthy
// carabao mangoes photographed at home it named a disease for 40% at the 50% cutoff, 4% at 75%,
// while on its own test photos it still answers 88% of the time (96% correct) at 75%.
// So below 75% a fruit disease is only "Possibly …" (low confidence), with a retake prompt.
const FRUIT_DISEASE_UNSURE = 0.75;
const FRUIT_DISEASE_CONFIDENT = 0.85;
// The "is this a mango?" check (gate model) only stops a scan when it is at least this sure. The first
// check wrongly stopped 23-38% of real mango photos at 60% and 2-3% at 90% (see README).
const GATE_CUTOFF = 0.9;
// A fruit photographed in leaf mode (or the reverse) gets a nonsense answer from the wrong model, so
// "this looks like a mango fruit/leaf" is asked from 60%. With the check retrained on real-world mangoes and
// on other fruits and leaves, at these cutoffs no question is asked for real carabao, rotten or red mangoes
// or unseen mango leaves, while 93% of other fruits, 96% of other leaves and 92% of everyday objects are
// stopped (training/check_gate.py, README). 75% would stop more of them but starts questioning real mangoes.
const WRONG_MODE_CUTOFF = 0.6;
const GATE_EXPECTED = { leaf: 'Mango leaf', fruit: 'Mango fruit' };

const $view = document.getElementById('view');

// Messenger, Facebook and Instagram open links in their own built-in browser, which often does not keep
// the offline copy: the AI models are then downloaded again on every visit, so scans feel slow.
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Line\//i.test(navigator.userAgent);
const inAppNote = () => (IN_APP_BROWSER ? `<p class="draft-note in-app">${icon('warn')}<span>${t('You opened AgriVision inside Messenger or Facebook, so the AI may download again every time and scans are slower. Tap the menu (⋯) and choose "Open in browser" (Chrome).')}</span></p>` : '');

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ------------------------------------------------------------------ interpretation
/** Turns raw predictions into what the user sees: status, title, advice. */
function interpret(scan) {
  if (scan.mode === 'leaf') {
    const top = scan.leaf[0];
    const info = LEAF[top.label] || { name: top.label, status: 'disease', summary: '' };
    return result(info, info.name, top, UNSURE, CONFIDENT);
  }
  if (scan.disease) {
    const top = scan.disease[0];
    const info = FRUIT_DISEASE[top.label] || { name: top.label, status: 'disease', summary: '' };
    return result(info, info.name, top, FRUIT_DISEASE_UNSURE, FRUIT_DISEASE_CONFIDENT);
  }
  // Fruit scans saved before the fruit-disease model existed: the quality grade is the result.
  const top = scan.grade[0];
  const info = GRADE[top.label] || { name: top.label, label: top.label, status: 'warn', summary: '' };
  return result(info, `${info.label} (${info.name})`, top, UNSURE, CONFIDENT);
}

function result(info, name, top, low, high) {
  const lvl = level(top.prob, low, high);
  return { status: info.status, level: lvl, title: hedge(name, lvl), top, info };
}

/** 'high' | 'medium' | 'low', from the top probability and the model's two cutoffs. */
const level = (p, low = UNSURE, high = CONFIDENT) => (p >= high ? 'high' : p >= low ? 'medium' : 'low');
/** "Anthracnose", "Likely Anthracnose" or "Possibly Anthracnose". */
const hedge = (name, lvl) => (lvl === 'high' ? name
  : lvl === 'medium' ? t('Likely {name}', { name }) : t('Possibly {name}', { name }));
const LEVEL_TEXT = () => ({ high: t('High confidence'), medium: t('Medium confidence'), low: t('Low confidence') });
const noun = (mode) => (mode === 'leaf' ? t('leaf') : t('fruit'));

/** Short result text for list badges: "Healthy", "Anthracnose", "Excellent". */
function shortResult(scan, r) {
  if (scan.mode === 'leaf' || scan.disease) return r.top.label === 'Healthy' ? t('Healthy') : r.info.name;
  return r.info.label || r.info.name;
}

const scanItem = (s) => {
  const r = interpret(s);
  return recentScanItem({ id: s.id, thumb: s.thumb, type: s.mode === 'leaf' ? t('Mango leaf') : t('Mango fruit'), time: s.time,
    status: r.status, result: shortResult(s, r), low: r.level === 'low', lowText: t('Low confidence') });
};

// ------------------------------------------------------------------ views
const views = {};

views.home = async () => {
  const scans = await allScans().catch(() => []);
  const counts = { healthy: 0, issues: 0 };
  for (const s of scans) {
    const { status } = interpret(s);
    if (status === 'healthy') counts.healthy++;
    else counts.issues++;
  }
  return `
    ${inAppNote()}
    <section class="hero">
      <div class="hero-text">
        <h1>${t("Check your mango's health in seconds")}</h1>
        <p>${t('Photograph a mango leaf or fruit. The AI runs on your phone, even offline.')}</p>
      </div>
      <img class="hero-art" src="icons/mango-art.svg" alt="" width="150" height="150">
    </section>
    <div class="scan-cards">
      ${scanActionCard({ href: '#scan/leaf', art: 'icons/leaf-art.svg', label: t('Scan a leaf'), cls: 'leaf' })}
      ${scanActionCard({ href: '#scan/fruit', art: 'icons/mango-art.svg', label: t('Scan a fruit'), cls: 'fruit' })}
    </div>
    ${monitoringSummary({ total: scans.length, ...counts })}
    ${scans.length
      ? glassCard(`<div class="row-between">${cardTitle(t('Recent scans'))}<a class="see-all" href="#history">${t('See all')} ${icon('chevron')}</a></div>
          <ul class="scan-list">${scans.slice(0, 3).map(scanItem).join('')}</ul>`, 'recent')
      : emptyState({ ic: 'scan', text: t('No scans yet. Take your first photo of a mango leaf or fruit to start monitoring.'), action: `<a class="btn primary" href="#scan">${t('Start scanning')}</a>` })}
    ${glassCard(`${cardTitle(t('Tips for accurate results'), 'info', 'mango')}
      <ul class="pretty-list">
        <li>${t('Photograph <b>one</b> leaf or fruit, filling most of the frame.')}</li>
        <li>${t('Use a <b>plain, light background</b> (paper, table). The models were trained this way.')}</li>
        <li>${t('Use daylight; avoid blur, shadows and flash glare.')}</li>
      </ul>`, 'tips')}`;
};

/** Scan selection screen (paper, Table III): choose fruit or leaf before the camera opens. */
function scanSelection() {
  const option = (mode, art, title, text) => `
    <a class="card select-card" href="#scan/${mode}">
      <img src="icons/${art}.svg" alt="" width="64" height="64">
      <span class="grow"><b>${title}</b><small>${text}</small></span>${icon('chevron', 'chev')}
    </a>`;
  return `
    <h1 class="page-title">${t('What do you want to scan?')}</h1>
    <p class="muted on-glass">${t('Choose fruit or leaf, then photograph one fruit or one leaf.')}</p>
    ${option('fruit', 'mango-art', t('Mango fruit'), t('Healthy or diseased, possible disease, and harvest readiness'))}
    ${option('leaf', 'leaf-art', t('Mango leaf'), t('Healthy or diseased, and the possible disease or pest'))}`;
}

views.scan = async (mode) => {
  if (mode !== 'fruit' && mode !== 'leaf') return scanSelection();
  const live = cameraSupported();
  views.scan.mount = () => mountScan(mode, live);
  return `
    ${inAppNote()}
    ${scannerModeToggle(mode)}
    ${cameraViewfinder(mode, live)}
    ${cameraControls(live)}
    <p class="model-status" id="modelStatus" role="status" hidden></p>
    <p class="hint">${mode === 'leaf'
      ? t('Detects: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold, or Healthy.')
      : t('Detects: Anthracnose, Bacterial black spot, Scab, Stem-end rot, or Healthy. Also estimates harvest readiness from the maturity stage and grades quality.')}</p>`;
};

// The variety model (8 Pakistani varieties only) is not run: it cannot recognise Philippine varieties.
const SCAN_TASKS = { leaf: ['leaf'], fruit: ['fruit_disease', 'fruit_grade', 'ripeness'] };
const SUPPLEMENTAL_TASKS = { leaf: 'leaf_binary', fruit: 'fruit_disease_expanded' };

let unsubscribeProgress = null;

async function mountScan(mode, live) {
  const mountedNavigation = navigation;
  const mountedHash = location.hash;
  const isCurrent = () => navigation === mountedNavigation && location.hash === mountedHash;
  const busy = document.getElementById('busy');
  const busyText = document.getElementById('busyText');
  const controls = [...document.querySelectorAll('#shutter, #pick, #snap')];
  let working = false;
  const setBusy = (text) => {
    busy.hidden = !text;
    if (text) busyText.textContent = text;
    controls.forEach((c) => { c.disabled = !!text; });
  };

  // The first time, the models are downloaded (about 8.5 MB each): show how far that is, under the
  // camera and on the busy overlay, so the app never looks frozen.
  let ready = false;
  const status = document.getElementById('modelStatus');
  const downloading = ({ loaded, total }) => {
    if (!isCurrent() || ready || !total) return;
    const p = `${Math.floor((loaded / total) * 100)}%`;
    status.hidden = false;
    status.textContent = t('Downloading AI models… {p} (first time only)', { p });
    if (!busy.hidden) busyText.textContent = status.textContent;
  };
  unsubscribeProgress?.();
  const stopProgress = onDownloadProgress(downloading);
  unsubscribeProgress = stopProgress;
  const modelsReady = Promise.all(['gate', ...SCAN_TASKS[mode]].map(loadModel));
  modelsReady.then(() => {
    ready = true;
    status.hidden = true;
    stopProgress();
  }, (e) => {
    stopProgress();
    if (isCurrent()) toast(t('Could not load the AI model: {msg}', { msg: e.message }));
  });

  const video = document.getElementById('video');
  const showCameraProblem = (text) => {
    document.getElementById('viewfinder')?.classList.add('nocam');
    const msg = document.getElementById('nocamMsg');
    if (msg) { msg.hidden = false; document.getElementById('nocamText').textContent = text; }
  };
  if (live) {
    startCamera(video).catch((e) => {
      if (!isCurrent()) return;
      const denied = e.name === 'NotAllowedError';
      showCameraProblem(denied
        ? t('Camera permission was denied. Allow camera access in your browser settings, or use Gallery.')
        : t('The camera is not available on this device. Use Gallery to pick a photo.'));
      toast(denied ? t('Camera permission denied. You can still use Gallery.') : t('Camera unavailable: {msg}', { msg: e.message }));
    });
  }

  const closeNotice = () => document.getElementById('gateNotice')?.remove();

  /** Asks before analysing a photo that the gate model thinks is not what this mode expects. */
  function askAboutPhoto(source, gate) {
    const other = mode === 'leaf' ? 'fruit' : 'leaf';
    const wrongMode = gate.label === GATE_EXPECTED[other];
    const p = pct(gate.prob);
    // Whole sentences per mode (not word swaps) so each language can use its own word order.
    const text = mode === 'leaf' ? {
      wrongTitle: t('This looks like a mango fruit'),
      wrongText: t('The AI is {p} sure this photo shows a mango fruit, but you are in leaf mode.', { p }),
      notTitle: t("This doesn't look like a mango leaf"),
      notText: t('The AI is {p} sure this is not a mango leaf or fruit. Photograph one mango leaf on a plain, light background.', { p }),
      switchTo: t('Analyze as fruit'),
      anyway: t('Analyze as leaf anyway'),
    } : {
      wrongTitle: t('This looks like a mango leaf'),
      wrongText: t('The AI is {p} sure this photo shows a mango leaf, but you are in fruit mode.', { p }),
      notTitle: t("This doesn't look like a mango fruit"),
      notText: t('The AI is {p} sure this is not a mango leaf or fruit. Photograph one mango fruit on a plain, light background.', { p }),
      switchTo: t('Analyze as leaf'),
      anyway: t('Analyze as fruit anyway'),
    };
    closeNotice();
    document.body.insertAdjacentHTML('beforeend', gateNotice({
      title: wrongMode ? text.wrongTitle : text.notTitle,
      text: wrongMode ? text.wrongText : text.notText,
      buttons: [
        ...(wrongMode ? [{ id: 'switch', label: text.switchTo, primary: true }] : []),
        { id: 'retake', label: t('Retake'), primary: !wrongMode },
        { id: 'anyway', label: text.anyway },
      ],
    }));
    const notice = document.getElementById('gateNotice');
    notice.querySelector('button')?.focus();
    notice.addEventListener('click', (e) => {
      const choice = e.target.closest('[data-gate]')?.dataset.gate;
      if (!choice) return;
      closeNotice();
      working = false;
      if (choice === 'retake') {
        if (live) startCamera(video).catch(() => {});
      } else {
        analyze(source, choice === 'switch' ? other : mode, true);
      }
    });
  }

  async function analyze(source, scanMode = mode, skipCheck = false) {
    if (working || !isCurrent()) return;
    working = true;
    const started = performance.now();
    try {
      setBusy(ready ? t('Analyzing…') : t('Getting the AI ready…'));
      await modelsReady;
      if (!isCurrent()) return;
      setBusy(t('Analyzing…'));
      // Let the spinner and text appear before the models keep the phone busy for a moment.
      await new Promise((r) => setTimeout(r, 30));
      if (scanMode !== mode) await Promise.all(SCAN_TASKS[scanMode].map(loadModel));
      if (!skipCheck) {
        const gate = (await classify('gate', source)).preds[0];
        if (!isCurrent()) return;
        const wrongMode = gate.label === GATE_EXPECTED[scanMode === 'leaf' ? 'fruit' : 'leaf'];
        if (gate.label !== GATE_EXPECTED[scanMode] && gate.prob >= (wrongMode ? WRONG_MODE_CUTOFF : GATE_CUTOFF)) {
          setBusy('');
          askAboutPhoto(source, gate);
          return; // `working` stays true until the user picks an option
        }
      }
      const [primary, supplemental] = await Promise.all([
        Promise.all(SCAN_TASKS[scanMode].map((t) => classify(t, source))),
        classify(SUPPLEMENTAL_TASKS[scanMode], source).catch(() => null),
      ]);
      if (!isCurrent()) return;
      const [first, second, third] = primary;
      const scan = {
        mode: scanMode,
        time: Date.now(),
        ms: Math.round(performance.now() - started), // response time: preprocessing + classification
        thumb: thumbnail(source, 160),
        image: thumbnail(source, 720),
        // Heatmap of the main result: the leaf or fruit diagnosis.
        heat: heatmapImage(source, first.cam),
        supplemental: supplemental?.preds ?? null,
        ...(scanMode === 'leaf' ? { leaf: first.preds }
          : { disease: first.preds, grade: second.preds, ripeness: third.preds }),
      };
      scan.id = await saveScan(scan);
      if (isCurrent()) location.hash = `#result/${scan.id}`;
    } catch (e) {
      if (!isCurrent()) return;
      console.error(e);
      toast(t('Analysis failed: {msg}', { msg: e.message }));
      setBusy('');
      working = false;
    }
  }

  document.getElementById('shutter')?.addEventListener('click', () => {
    if (working) return;
    if (!video?.videoWidth) return toast(t('Camera is not ready yet.'));
    const frame = captureFrame(video);
    stopCamera();
    analyze(frame);
  });
  for (const id of ['pick', 'snap']) {
    document.getElementById(id)?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      e.target.value = ''; // allow picking the same photo again
      if (!file || working) return;
      try { stopCamera(); analyze(await fileToImage(file)); } catch (err) { toast(err.message); }
    });
  }
}

function barList(preds, nameOf, n = 3) {
  return `<ul class="bars">${preds.slice(0, n).map((p) => `
    <li><span>${esc(nameOf(p.label))}</span><b>${pct(p.prob)}</b>
    <i aria-hidden="true" style="--w:${(p.prob * 100).toFixed(1)}%"></i></li>`).join('')}</ul>`;
}

views.result = async (id) => {
  const scan = await getScan(Number(id));
  if (!scan) return notFound();
  const r = interpret(scan);
  const info = r.info;
  const what = noun(scan.mode);
  const nameLeaf = (l) => LEAF[l]?.name || l;
  const nameDisease = (l) => FRUIT_DISEASE[l]?.name || l;
  const [heading, preds, nameOf] = scan.mode === 'leaf' ? [t('Top predictions'), scan.leaf, nameLeaf]
    : scan.disease ? [t('Top predictions'), scan.disease, nameDisease]
      : [t('Quality grade scores'), scan.grade, nameGrade];
  // Most important first: what it is, then what to do, then (folded) the details.
  // On a low-confidence result, retaking the photo is the main next step (yellow button in the retake card).
  let body = `<a class="btn ${r.level === 'low' ? 'glass-dark' : 'primary'} wide" href="#recommend/${scan.id}">${icon('clipboard')} ${t('View recommendations')}</a>`;

  if (r.level === 'low') body += retakeCard(scan.mode);

  body += glassCard(`${cardTitle(t('Condition description'), 'info', 'mango')}
    <p>${esc(info.summary)}</p>
    ${info.cause ? `<p class="muted small"><b>${t('Cause:')}</b> ${esc(info.cause)}</p>` : ''}
    ${info.symptoms?.length ? `<details><summary>${t('Signs to look for')}</summary><ul class="pretty-list">${info.symptoms.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}`);

  if (scan.ripeness) body += harvestNotice(scan, r) || harvestCard(scan.ripeness);

  if (scan.disease) body += gradeCard(scan.grade);

  body += foldCard({ title: heading, ic: 'doc', peek: `${esc(nameOf(preds[0].label))} ${pct(preds[0].prob)}`, inner: barList(preds, nameOf) });

  if (scan.supplemental?.length) {
    const label = (value) => value === 'Healthy' ? t('Healthy') : value === 'Diseased' ? t('Diseased') : nameDisease(value);
    const top = scan.supplemental[0];
    body += foldCard({
      title: scan.mode === 'leaf' ? t('Additional leaf health check') : t('Expanded fruit disease check'),
      ic: 'doc', peek: `${esc(label(top.label))} ${pct(top.prob)}`,
      inner: `<p class="small">${t('This additional model still needs independent field testing.')}</p>${barList(scan.supplemental, label)}`,
    });
  } else if (scan.supplemental === null) {
    body += glassCard(`<p>${t('The additional model could not run. Scan again to retry.')}</p>`, 'warn-card');
  }

  if (scan.heat) {
    body += foldCard({
      title: t('Where the AI looked'), ic: 'search', tone: 'mango', cls: 'heat-card',
      inner: `<img class="heat-img" src="${scan.heat}" alt="${esc(t('Heatmap of the areas of the photo that influenced the result'))}" width="320" height="320">
      <div class="heat-legend" aria-hidden="true"><span>${t('Less')}</span><i></i><span>${t('More influence')}</span></div>
      <p class="small">${t('Red areas influenced the result the most. They should be on the spots, damage or skin of the {what}.', { what })}</p>
      <p class="muted small">${t('If the red is mostly on the background, the AI may be judging the surface instead of the {what}: retake the photo on a plain surface and trust this result less.', { what })}</p>`,
    });
  }

  if (scan.variety) { // scans saved before the variety card was retired
    const v = scan.variety[0];
    body += glassCard(`${cardTitle(t('Closest variety match'), 'mango', 'mango')}
      <p><b>${esc(v.label)}</b> · ${pct(v.prob)}</p><p class="muted">${esc(VARIETY[v.label] || '')}</p>
      <p class="muted small">${t('The variety model only knows 8 Pakistani varieties from the dataset. Local varieties such as Carabao or Pico are not in the training data, so treat this as a closest look-alike, not an identification.')}</p>`);
  }

  return `
    ${detectionResultCard({
      status: r.status,
      statusText: STATUS_TEXT[r.status],
      chip: levelChip(r.level, true),
      title: r.title,
      prob: r.top.prob,
      photo: scan.image,
      photoAlt: t('Scanned mango {what}', { what }),
      note: `<p class="muted meta">${scan.mode === 'leaf' ? t('Leaf scan') : t('Fruit scan')} · ${esc(fmtDate(scan.time))}${
        scan.ms ? ` · ${t('analyzed in {s} s on this device', { s: (scan.ms / 1000).toFixed(1) })}` : ''}.
        ${t("Confidence is the model's own score, not a guarantee.")}</p>`,
    })}
    ${body}
    <div class="btn-row">
      <a class="btn glass-dark" href="#scan/${scan.mode}">${icon('scan')} ${t('Scan again')}</a>
      <button class="btn glass-dark" type="button" data-delete="${scan.id}">${icon('trash')} ${t('Delete')}</button>
    </div>`;
};

/** Recommendations screen (paper: FR6, Table III, Fig. 5 "Recommendation View"). */
views.recommend = async (id) => {
  const scan = await getScan(Number(id));
  if (!scan) return notFound();
  const r = interpret(scan);
  const info = r.info;
  const what = noun(scan.mode);
  let body = DRAFT ? draftNote() : '';

  // A low-confidence result still gets its advice, but must be confirmed before acting on it.
  if (r.level === 'low') {
    body += glassCard(`${cardTitle(t('Confirm this result first'), 'warn', 'warn')}
      <p>${t('The AI is not very sure about this result. Retake the photo, and confirm with an agricultural technician before using any chemical.')}</p>
      <ul class="pretty-list">
        <li>${t('Photograph one {what} filling most of the frame, on a plain, light background, in daylight.', { what })}</li>
        <li>${t('If the problem looks serious or spreads, show the {what} to your Municipal Agriculture Office or an agricultural technician.', { what })}</li>
      </ul>`, 'warn-card');
  }
  if (info.status === 'healthy') {
    if (info.tips?.length) body += listCard({ title: t('Maintenance tips'), ic: 'leaf', tone: 'ok', items: info.tips });
    if (info.prevention?.length) body += listCard({ title: t('Preventive measures'), ic: 'check', tone: 'ok', items: info.prevention });
  } else {
    if (info.prevention?.length) body += listCard({ title: t('Preventive measures'), ic: 'check', tone: 'ok', items: info.prevention });
    if (info.actions?.length) {
      body += listCard({
        title: t('Tips and suggested actions'), ic: 'clipboard', tone: 'mango', items: info.actions, ordered: true,
        footer: `<p class="chem-note small">${icon('warn')} ${esc(CHEMICAL_NOTE)}</p>`,
      });
    }
    if (!info.prevention && !info.actions) body += glassCard(`<p>${esc(info.summary || '')}</p>`); // old grade-only scans
  }

  if (scan.ripeness) {
    const notice = harvestNotice(scan, r);
    const h = HARVEST[scan.ripeness[0].label];
    if (notice) body += notice;
    else if (h) body += glassCard(`${cardTitle(t('Harvest'), 'mango', 'mango')}<p><b>${esc(h.when)}.</b> ${esc(h.message)}</p>${levelChip(level(scan.ripeness[0].prob))}`);
  }

  if (info.sources?.length) {
    body += glassCard(`${cardTitle(t('Sources'), 'doc')}
      <ul class="pretty-list small">${info.sources.map((k) => `<li>${esc(SOURCES[k] || k)}</li>`).join('')}</ul>
      <p class="muted small">${t('These recommendations are for information only, may not cover every situation, and should be confirmed with agricultural specialists. AgriVision is a supplementary decision-support tool, not a replacement for professional diagnosis.')}</p>`);
  }

  return `
    <section class="result-head ${r.status} rec-head">
      <p class="muted small">${t('Recommendations for this {what}', { what })}</p>
      <div class="result-status">${statusBadge(r.status, STATUS_TEXT[r.status], true)}${levelChip(r.level)}</div>
      <h1>${esc(r.title)}</h1>
    </section>
    ${body}
    <div class="btn-row">
      <a class="btn glass-dark" href="#result/${scan.id}">${icon('back')} ${t('Back to result')}</a>
      <a class="btn primary" href="#scan/${scan.mode}">${icon('scan')} ${t('Scan again')}</a>
    </div>`;
};

const nameGrade = (l) => (GRADE[l] ? `${GRADE[l].label} (${GRADE[l].name})` : l);

/** Confidence chip; hidden for high confidence unless `always`. */
const levelChip = (lvl, always = false) => (lvl === 'high' && !always ? ''
  : `<span class="level-chip ${lvl}"><i aria-hidden="true"></i>${esc(LEVEL_TEXT()[lvl])}</span>`);

/** Low-confidence result: how to get a surer one, with a one-tap retake. */
const retakeCard = (mode) => glassCard(`${cardTitle(t('How to get a surer result'), 'camera', 'warn')}
  <ul class="pretty-list"><li>${t('Photograph one {what} on a plain, light background.', { what: noun(mode) })}</li>
    <li>${t('Move closer and use good daylight; avoid blur and shadows.')}</li></ul>
  <a class="btn primary wide retake" href="#scan/${mode}">${icon('camera')} ${t('Retake photo')}</a>`, 'warn-card');

const notFound = () => emptyState({ ic: 'question', text: t('Scan not found.'), action: `<a class="btn primary" href="#home">${t('Go home')}</a>` });

/** Shown with translated advice until a native speaker has checked the translation. */
const draftNote = () => `<p class="draft-note">${icon('warn')}<span>${t('This translation is a draft and has not yet been checked by a native speaker. If anything is unclear, read it in English.')}
  <button type="button" class="link-btn" data-lang="en">${t('Show in English')}</button></span></p>`;

/** Quality grade as a secondary card (fruit scans that have a disease result). */
function gradeCard(preds) {
  const top = preds[0];
  const info = GRADE[top.label];
  const lvl = level(top.prob);
  const head = `<p><b>${esc(hedge(nameGrade(top.label), lvl))}</b> · ${pct(top.prob)}</p>
      ${info ? `<p>${esc(info.summary)}</p>` : ''}`;
  return foldCard({
    title: t('Quality grade'), ic: 'doc', tone: 'mango',
    peek: esc(hedge(GRADE[top.label]?.label || top.label, lvl)),
    inner: `${head}${barList(preds, nameGrade)}
    <p class="muted small">${t('Based on visible skin quality (Codex mango classes), not on taste or ripeness.')}</p>`,
  });
}

const RIPENESS_ORDER = Object.keys(RIPENESS);
const ripeName = (l) => {
  const r = RIPENESS[l];
  if (!r) return l;
  return r.name === r.local ? r.name : `${r.name} (${r.local})`;
};

function harvestNotice(scan, result) {
  let message;
  if (result.status === 'disease') {
    message = t('Possible disease or decay. Inspect the fruit before making a harvest decision.');
  } else if (!scan.disease || result.level === 'low') {
    message = t('Fruit health is uncertain. Inspect the fruit before making a harvest decision.');
  } else if (scan.ripeness[0].prob < CONFIDENT) {
    message = t('The ripeness estimate is too uncertain for harvest guidance. Try a clearer photo.');
  } else {
    return '';
  }
  return glassCard(`${cardTitle(t('Harvest guidance unavailable'), 'warn', 'warn')}<p>${message}</p>`, 'warn-card');
}

/** Harvest readiness (paper: FR7, Table V), from the predicted maturity stage. */
function harvestCard(preds) {
  const top = preds[0];
  const lvl = level(top.prob);
  const h = HARVEST[top.label];
  const steps = RIPENESS_ORDER.map((k) => {
    const on = k === top.label;
    return `<li class="${on ? 'on' : ''}"${on ? ' aria-current="step"' : ''}>${esc(RIPENESS[k].local)}</li>`;
  }).join('');
  const head = !h ? '' : `<p class="harvest-when">${statusBadge(h.status, h.when, true)}${levelChip(lvl)}</p>
      <div class="harvest-eta"><span>${t('Estimated time until harvest')}</span><b>${esc(h.eta)}</b></div>
      <p>${esc(h.message)}</p>
      <p class="muted small">${t('Maturity stage: <b>{stage}</b> · skin colour {name}, {p}', { stage: esc(h.stage), name: esc(ripeName(top.label)), p: pct(top.prob) })}</p>`;
  return glassCard(`${cardTitle(t('Harvest readiness'), 'mango', 'mango')}
    ${head}
    <ol class="ripe-scale" aria-label="${esc(t('Maturity stages from unripe to ripe'))}">${steps}</ol>
    <details><summary>${t('How to confirm the fruit is mature (BAFS)')}</summary>
      <ul class="pretty-list small">${MATURITY_CHECKS.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></details>
    <p class="muted small">${t('Approximate: judged from skin colour only. Variety, weather and orchard practices also affect maturity. To be validated by agricultural specialists.')}</p>`, 'harvest');
}

views.history = async (filter = 'all') => {
  filter = ['leaf', 'fruit'].includes(filter) ? filter : 'all';
  const scans = (await allScans()).filter((s) => filter === 'all' || s.mode === filter);
  views.history.mount = () => mountHistorySearch();
  return `
    <div class="row-between page-head"><h1 class="page-title">${t('Scan history')}</h1>
      ${scans.length ? `<button class="btn small glass-dark" type="button" id="clearAll">${icon('trash')} ${t('Clear all')}</button>` : ''}</div>
    ${segmented([
      { href: '#history/all', label: t('All'), selected: filter === 'all' },
      { href: '#history/leaf', label: t('Leaves'), ic: 'leaf', selected: filter === 'leaf' },
      { href: '#history/fruit', label: t('Fruits'), ic: 'mango', selected: filter === 'fruit' },
    ], t('Filter scans'), 'small')}
    ${scans.length ? `
      <label class="search">${icon('search')}<span class="sr-only">${t('Search scans by result')}</span>
        <input type="search" id="historySearch" placeholder="${esc(t('Search results, e.g. Anthracnose'))}" autocomplete="off"></label>
      ${glassCard(`<ul class="scan-list" id="historyList">${scans.map(scanItem).join('')}</ul>
        <p class="muted small center" id="noMatch" hidden>${t('No scans match your search.')}</p>`, 'list-card')}`
      : emptyState({
        ic: 'history',
        text: { all: t('No scans yet.'), leaf: t('No leaf scans yet.'), fruit: t('No fruit scans yet.') }[filter],
        action: `<a class="btn primary" href="#scan${filter === 'all' ? '' : `/${filter}`}">${t('Start scanning')}</a>`,
      })}
    <p class="muted small center on-glass">${t('History is stored only on this device.')}</p>`;
};

function mountHistorySearch() {
  const input = document.getElementById('historySearch');
  if (!input) return;
  const rows = [...document.querySelectorAll('#historyList li')];
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    for (const li of rows) {
      const match = !q || li.dataset.search.includes(q);
      li.hidden = !match;
      shown += match;
    }
    document.getElementById('noMatch').hidden = shown > 0;
  });
}

const TASK_KIND = { gate: 'check', leaf: 'leaf', fruit_disease: 'fruit', fruit_grade: 'fruit', fruit_variety: 'fruit', ripeness: 'fruit' };

views.datasets = async (filter = 'all') => {
  filter = ['leaf', 'fruit'].includes(filter) ? filter : 'all';
  const [datasets, ...metrics] = await Promise.all([
    fetch('data/datasets.json').then((r) => {
      if (!r.ok) throw new Error(t('could not load dataset information (HTTP {status})', { status: r.status }));
      return r.json();
    }),
    ...Object.keys(TASK_KIND).map((t) => fetch(`models/${t}/metrics.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)),
  ]);
  const byTask = Object.fromEntries(metrics.filter(Boolean).map((m) => [m.task, m]));
  const shown = datasets.filter((d) => filter === 'all' || TASK_KIND[d.task] === filter);
  return `
    <h1 class="page-title">${t('Datasets & models')}</h1>
    <p class="muted on-glass">${t('Every model is trained on a mango photo dataset and evaluated on a held-out test set it never saw during training. Augmented copies and near-duplicate photos are kept in the same split to avoid inflated scores.')}</p>
    ${segmented([
      { href: '#datasets/all', label: t('All'), selected: filter === 'all' },
      { href: '#datasets/leaf', label: t('Leaf'), ic: 'leaf', selected: filter === 'leaf' },
      { href: '#datasets/fruit', label: t('Fruit'), ic: 'mango', selected: filter === 'fruit' },
    ], t('Filter datasets'), 'small')}
    ${shown.length ? shown.map((d) => datasetCard(d, byTask[d.task])).join('') : emptyState({ ic: 'data', text: t('No datasets in this category.') })}`;
};

function sessionNote(d) {
  const caps = Object.values(d.capture || {}).filter((c) => c.sessions);
  if (!caps.length) return '';
  const range = (k) => `${Math.min(...caps.map((c) => c[k]))}–${Math.max(...caps.map((c) => c[k]))}`;
  return `<li>${t('Shooting sessions per class: {sessions} over {days} day(s). Test photos come from the same sessions as training photos, so test accuracy is optimistic for photos taken elsewhere.', { sessions: range('sessions'), days: range('days') })}</li>`;
}

function datasetCard(d, m) {
  const max = Math.max(...Object.values(d.counts));
  const cm = m?.confusion_matrix;
  const k = TASK_KIND[d.task] || 'fruit';
  const kind = { leaf: t('Leaf'), fruit: t('Fruit'), check: t('Mango check') }[k];
  return glassCard(`
    <div class="dataset-head">
      <img src="icons/${k === 'leaf' ? 'leaf-art' : 'mango-art'}.svg" alt="" width="40" height="40">
      <div><span class="kind">${kind}</span><h2>${esc(d.title)}</h2></div>
    </div>
    ${d.task === 'fruit_variety' ? `<p class="warn-text small">${t('Not used in scans: it only knows 8 Pakistani varieties, not Philippine ones.')}</p>` : ''}
    <p class="small">${d.kaggle ? `<a href="${d.kaggle}" target="_blank" rel="noopener">${esc(d.kaggle.replace('https://www.', ''))}</a>` : esc(d.source || t('Source not recorded'))} · ${esc(d.license)}</p>
    ${m ? `<div class="stats">
      <div class="stat ok"><span class="stat-label">${t('Test accuracy')}</span><b>${pct(m.test_accuracy)}</b></div>
      <div class="stat"><span class="stat-label">${t('Macro F1')}</span><b>${m.test_macro_f1.toFixed(3)}</b></div>
      <div class="stat"><span class="stat-label">${t('Test images')}</span><b>${m.split.test}</b></div></div>
      <p class="chem-note small">${icon('info')} ${t('Measured on photos from the same dataset, not on your own photos. Expect lower accuracy in the field.')}</p>`
    : `<p class="warn-text">${t('Model not trained yet.')}</p>`}
    <details><summary>${t('Images per class ({n} total)', { n: d.total_images })}</summary>
    <ul class="bars counts">${Object.entries(d.counts).map(([c, n]) => `<li><span>${esc(c.replace(/_/g, ' '))}</span><b>${n}</b><i aria-hidden="true" style="--w:${(n / max) * 100}%"></i></li>`).join('')}</ul></details>
    <details><summary>${t('Data quality checks')}</summary><ul class="small">
      <li>${t('Unique source photos: {n} ({copies} augmented copies)', { n: d.unique_source_photos, copies: d.augmented_copies })}</li>
      <li>${t('Corrupt files: {n}', { n: d.corrupt_files.length })}</li>
      <li>${t('Exact duplicates: {n} sets ({cross} across classes)', { n: d.exact_duplicate_sets, cross: d.exact_duplicate_cross_class })}</li>
      <li>${t('Near-duplicate pairs: {n} ({cross} across classes)', { n: d.near_duplicate_pairs, cross: d.near_duplicate_cross_class_count })}</li>
      <li>${t('Common image sizes: {sizes}', { sizes: Object.keys(d.image_sizes_top5).slice(0, 3).join(', ') })}</li>
      ${sessionNote(d)}</ul></details>
    ${m ? `<details><summary>${t('Model & evaluation')}</summary><ul class="small">
      <li>${t('{arch}, input {size}×{size}', { arch: esc(m.architecture), size: m.input_size })}</li>
      <li>${t('Split (train/val/test): {train} / {val} / {test}, seed {seed}', { ...m.split, seed: m.seed })}</li>
      <li>${esc(m.split_method)}</li><li>${t('Trained {date}', { date: esc(m.trained_at.slice(0, 10)) })}</li></ul>
      <div class="table-wrap"><table><thead><tr><th>${t('Class')}</th><th>${t('Precision')}</th><th>${t('Recall')}</th><th>F1</th></tr></thead><tbody>
      ${m.classes.map((c) => `<tr><td>${esc(c)}</td><td>${m.per_class[c].precision.toFixed(2)}</td><td>${m.per_class[c].recall.toFixed(2)}</td><td>${m.per_class[c]['f1-score'].toFixed(2)}</td></tr>`).join('')}
      </tbody></table></div>
      <figure class="heat-fig"><p class="small muted">${t('Where the model looks (Grad-CAM) on held-out test photos. Red = most influence on the prediction.')}</p>
        <a href="data/heatmaps/${esc(d.task)}.jpg" target="_blank" rel="noopener"><img class="heat-sheet" src="data/heatmaps/${esc(d.task)}.jpg"
        alt="${esc(t('Grad-CAM heatmaps for {title}', { title: d.title }))}" loading="lazy" onerror="this.closest('figure').remove()"></a>
        <p class="small muted">${t('Tap to open full size.')}</p></figure>
      <p class="small muted">${t('Confusion matrix (rows = actual, columns = predicted)')}</p>
      <div class="table-wrap"><table class="cm"><thead><tr><th></th>${m.classes.map((_, j) => `<th>${j + 1}</th>`).join('')}</tr></thead><tbody>
      ${cm.map((row, i) => `<tr><th title="${esc(m.classes[i])}">${i + 1}. ${esc(m.classes[i])}</th>${row.map((v, j) => `<td class="${i === j ? 'diag' : v ? 'off' : ''}">${v}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div></details>` : ''}
    <p class="small muted cite">${esc(d.citation)}</p>`, 'dataset');
}

views.about = async () => `
  <h1 class="page-title">${t('About AgriVision')}</h1>
  ${glassCard(`${cardTitle(t('AgriVision: Mango Fruit and Leaf Health Monitoring System'), 'mango', 'mango')}
    <p>${t('A mobile application that lets you scan a mango fruit or leaf and uses AI-based image classification to tell whether it is healthy or diseased. When a disease is detected it shows the possible disease with tips, preventive measures and suggested treatment actions; when healthy, maintenance tips. For fruits it also estimates harvest readiness.')}</p>
    <p class="muted small">${t('For anyone who takes care of mango trees: farmers, growers, home gardeners and students.')}</p>`)}
  ${glassCard(`${cardTitle(t('How it works'), 'info', 'mango')}<ol class="pretty-list">
    <li>${t('<b>Input:</b> a photo of a mango fruit or leaf, captured with the camera or chosen from the gallery.')}</li>
    <li>${t('<b>Image preprocessing:</b> the photo is resized and normalized on your phone.')}</li>
    <li>${t('<b>AI classification:</b> MobileNetV3 models (ONNX Runtime Web) check that it is a mango, then predict the health condition and, for fruits, the maturity stage. Photos never leave your phone.')}</li>
    <li>${t('<b>Recommendation component:</b> the result is matched with condition information, preventive measures, tips and suggested actions (based on BAFS and NHB guidance), and the maturity stage with a harvest estimate.')}</li>
    <li>${t('<b>Output:</b> the possible condition, its description, recommendations and, for fruits, harvest readiness. Scans are kept in your on-device history.')}</li></ol>`)}
  ${glassCard(`${cardTitle(t('Limitations'), 'warn', 'warn')}<ul class="pretty-list">
    <li>${t('Leaf images in the training set are single leaves on plain backgrounds; photos of whole trees are not supported.')}</li>
    <li>${t('Supports mango fruits and leaves only. Fruit: Anthracnose, Bacterial black spot, Scab, Stem-end rot. Leaf: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold. Other problems may be shown as the closest of these.')}</li>
    <li>${t('Fruit photos in the training sets are single fruits on plain backgrounds, mostly from India and Pakistan.')}</li>
    <li>${t('Variety is not identified: the only variety dataset has 8 Pakistani varieties, not Carabao, Pico or other local ones.')}</li>
    <li>${t('Ripeness is judged from skin colour only. Varieties that stay green when ripe can be rated less ripe than they are.')}</li>
    <li>${t('Accuracy can be affected by lighting, camera quality, image orientation and clarity.')}</li>
    <li>${t('The harvest estimate is approximate: variety, weather and orchard practices also affect maturity.')}</li>
    <li>${t('No laboratory, soil or chemical testing is done. Recommendations are for information only and should be confirmed with agricultural specialists before chemical treatments are applied.')}</li>
    <li>${t('AgriVision gives a preliminary assessment and does not replace professional diagnosis by agricultural specialists.')}</li></ul>`)}
  ${glassCard(`${cardTitle(t('Language'), 'globe', 'mango')}
    <p>${t('The app is shown in {language}.', { language: esc(LANG.native) })}</p>
    <a class="btn glass-dark" href="#language">${icon('globe')} ${t('Change language')}</a>`)}`;

/** Language choice (paper, Future Work). Each option is labelled in its own language. */
views.language = async () => {
  const option = (l) => {
    const on = l.code === LANG.code;
    return `
    <button type="button" class="card select-card lang-option" data-lang="${l.code}" lang="${l.code}" aria-pressed="${on}">
      <span class="lang-code" aria-hidden="true">${l.code.toUpperCase()}</span>
      <span class="grow"><b>${esc(l.native)}</b>${l.pack && !l.pack.reviewed ? `<small>${esc(l.pack.ui['Draft translation'] || 'Draft translation')}</small>` : ''}</span>
      ${on ? icon('check', 'chev on') : ''}
    </button>`;
  };
  return `
    <h1 class="page-title">${t('Language')}</h1>
    <p class="muted on-glass">${t('Choose the language for the app. Disease names stay in English, as used by agricultural offices.')}</p>
    ${LANGUAGES.map(option).join('')}
    ${glassCard(`<p class="small">${t('The Filipino and Cebuano translations are drafts and have not yet been checked by native speakers. Recommendations about chemicals, doses and timing should always be confirmed with your Municipal Agriculture Office.')}</p>`)}`;
};

// ------------------------------------------------------------------ router
const TOP = new Set(['home', 'scan', 'history', 'datasets', 'about']);

// Each navigation gets a number. A screen that finishes loading after the user has already moved on
// (for example Home still reading the scan history when Scan is tapped) is dropped, so it can never
// replace the screen the user asked for.
let navigation = 0;

async function route() {
  const current = ++navigation;
  const [name = 'home', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const view = views[name] ? name : 'home';
  if (view !== 'scan') stopCamera();
  document.getElementById('gateNotice')?.remove();
  document.querySelectorAll('.tabbar a[data-tab]').forEach((a) => {
    const on = a.dataset.tab === view;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.querySelector('.tab-fab')?.classList.toggle('active', view === 'scan');
  document.getElementById('backBtn').hidden = TOP.has(view);
  document.querySelector('.app-header').classList.toggle('sub', !TOP.has(view));
  $view.setAttribute('aria-busy', 'true');
  $view.innerHTML = loadingState();
  try {
    views[view].mount = null;
    const html = await views[view](arg && decodeURIComponent(arg));
    if (current !== navigation) return; // a newer screen was requested meanwhile
    $view.innerHTML = html;
    views[view].mount?.(); // wire up event listeners once the HTML is in the page
  } catch (e) {
    if (current !== navigation) return;
    console.error(e);
    $view.innerHTML = errorState(e.message);
  }
  $view.removeAttribute('aria-busy');
  $view.dataset.view = view;
  window.scrollTo(0, 0);
  // Move focus to the new screen so screen readers announce it (not on first load).
  if (route.started) $view.focus({ preventScroll: true });
  route.started = true;
}

document.getElementById('backBtn').addEventListener('click', () => (history.length > 1 ? history.back() : (location.hash = '#home')));

$view.addEventListener('click', async (e) => {
  const del = e.target.closest('[data-delete]');
  if (del && confirm(t('Delete this scan?'))) {
    await deleteScan(Number(del.dataset.delete));
    toast(t('Scan deleted'));
    location.hash = '#history';
  }
  if (e.target.closest('#clearAll') && confirm(t('Delete all scan history on this device?'))) {
    await clearScans();
    toast(t('History cleared'));
    route();
  }
  const lang = e.target.closest('[data-lang]');
  if (lang) setLanguage(lang.dataset.lang);
  const zoom = e.target.closest('[data-zoom]');
  if (zoom) {
    const open = zoom.closest('.result-head').classList.toggle('zoomed');
    zoom.setAttribute('aria-expanded', String(open));
  }
});

// Fixed text in index.html (header, navigation) in the chosen language.
document.documentElement.lang = LANG.code;
document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.textContent); });
document.querySelectorAll('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.getAttribute('aria-label'))));
const langBtn = document.getElementById('langBtn');
langBtn.setAttribute('aria-label', `${t('Language')}: ${LANG.native}`);
document.getElementById('langCode').textContent = LANG.code.toUpperCase();

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) {
  // The offline copy opens first, so a newly published version is downloaded in the background.
  // When it takes over, reload once so the user sees it now instead of on the next visit (not the
  // first install, and not in the middle of analysing a photo: then on the next screen change).
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    if (document.getElementById('busy')?.hidden === false) window.addEventListener('hashchange', () => location.reload(), { once: true });
    else location.reload();
  });
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.type === 'offline-ready' && !e.data.failed && !localStorage.getItem('offlineReadyShown')) {
      localStorage.setItem('offlineReadyShown', '1');
      toast(t('All scan types are now available offline.'));
    }
  });
  navigator.serviceWorker.register('sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then((reg) => {
      // One-time download of every model (~100 MB) so all scan types work offline. Skipped on
      // data saver or mobile data; models are then still saved the first time each one is used.
      const c = navigator.connection;
      if (c && (c.saveData || c.type === 'cellular' || /2g/.test(c.effectiveType || ''))) return;
      reg.active?.postMessage({ type: 'cache-models' });
    })
    .catch((e) => console.warn('Service worker not registered', e));
}
