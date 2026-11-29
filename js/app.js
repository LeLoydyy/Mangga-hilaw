import { classify, heatmapImage, loadModel } from './classifier.js';
import { cameraSupported, captureFrame, fileToImage, startCamera, stopCamera, thumbnail } from './camera.js';
import { allScans, clearScans, deleteScan, getScan, saveScan } from './history.js';
import {
  CHEMICAL_NOTE, FRUIT_DISEASE, GRADE, HARVEST, LEAF, MATURITY_CHECKS, RIPENESS, SOURCES, STATUS_TEXT, VARIETY,
} from './knowledge.js';
import {
  cameraControls, cameraViewfinder, cardTitle, detectionResultCard, emptyState, errorState, esc, gateNotice, glassCard, icon,
  listCard, loadingState, monitoringSummary, pct, recentScanItem, scanActionCard, scannerModeToggle, segmented, statusBadge,
} from './ui.js';

// Below this top-class probability the app refuses to give a diagnosis.
const UNSURE = 0.5;
// Between UNSURE and this value the diagnosis is phrased as "likely".
const CONFIDENT = 0.75;
// The fruit-disease model was trained only on close-ups on white backgrounds. On 203 healthy
// carabao mangoes photographed at home it named a disease for 40% at the 50% cutoff, 4% at 75%,
// while on its own test photos it still answers 88% of the time (96% correct) at 75%.
const FRUIT_DISEASE_UNSURE = 0.75;
const FRUIT_DISEASE_CONFIDENT = 0.85;
// The "is this a mango?" check (gate model) only stops a scan when it is at least this sure. At 90% it
// caught 90% of unseen non-mango photos and wrongly stopped 2-3% of real mango photos taken at home;
// at 60% it wrongly stopped 23-38% of those (see README).
const GATE_CUTOFF = 0.9;
const GATE_EXPECTED = { leaf: 'Mango leaf', fruit: 'Mango fruit' };

const $view = document.getElementById('view');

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
    if (top.prob < UNSURE) return { status: 'unsure', title: 'Not sure', top, info };
    return { status: info.status, title: (top.prob < CONFIDENT ? 'Likely ' : '') + info.name, top, info };
  }
  if (scan.disease) {
    const top = scan.disease[0];
    const info = FRUIT_DISEASE[top.label] || { name: top.label, status: 'disease', summary: '' };
    if (top.prob < FRUIT_DISEASE_UNSURE) return { status: 'unsure', title: 'Not sure', top, info };
    return { status: info.status, title: (top.prob < FRUIT_DISEASE_CONFIDENT ? 'Likely ' : '') + info.name, top, info };
  }
  // Fruit scans saved before the fruit-disease model existed: the quality grade is the result.
  const top = scan.grade[0];
  const info = GRADE[top.label] || { name: top.label, label: top.label, status: 'warn', summary: '' };
  if (top.prob < UNSURE) return { status: 'unsure', title: 'Not sure', top, info };
  return { status: info.status, title: `${top.prob < CONFIDENT ? 'Likely ' : ''}${info.label} (${info.name})`, top, info };
}

/** Short result text for list badges: "Healthy", "Anthracnose", "Class I", "Not sure". */
function shortResult(scan, r) {
  if (r.status === 'unsure') return 'Not sure';
  if (scan.mode === 'leaf' || scan.disease) return r.top.label === 'Healthy' ? 'Healthy' : r.info.name;
  return r.info.name;
}

const scanItem = (s) => {
  const r = interpret(s);
  return recentScanItem({ id: s.id, thumb: s.thumb, type: s.mode === 'leaf' ? 'Mango Leaf' : 'Mango Fruit', time: s.time, status: r.status, result: shortResult(s, r) });
};

// ------------------------------------------------------------------ views
const views = {};

views.home = async () => {
  const scans = await allScans().catch(() => []);
  const counts = { healthy: 0, issues: 0 };
  for (const s of scans) {
    const { status } = interpret(s);
    if (status === 'healthy') counts.healthy++;
    else if (status !== 'unsure') counts.issues++;
  }
  return `
    <section class="hero">
      <div class="hero-text">
        <h1>Check your mango's health in seconds</h1>
        <p>Photograph a mango leaf or fruit. The AI runs on your phone, even offline.</p>
      </div>
      <img class="hero-art" src="icons/mango-art.svg" alt="" width="150" height="150">
    </section>
    <div class="scan-cards">
      ${scanActionCard({ href: '#scan/leaf', art: 'icons/leaf-art.svg', label: 'Scan a leaf', cls: 'leaf' })}
      ${scanActionCard({ href: '#scan/fruit', art: 'icons/mango-art.svg', label: 'Scan a fruit', cls: 'fruit' })}
    </div>
    ${monitoringSummary({ total: scans.length, ...counts })}
    ${scans.length
      ? glassCard(`<div class="row-between">${cardTitle('Recent scans')}<a class="see-all" href="#history">See all ${icon('chevron')}</a></div>
          <ul class="scan-list">${scans.slice(0, 3).map(scanItem).join('')}</ul>`, 'recent')
      : emptyState({ ic: 'scan', text: 'No scans yet. Take your first photo of a mango leaf or fruit to start monitoring.', action: '<a class="btn primary" href="#scan/leaf">Start scanning</a>' })}
    ${glassCard(`${cardTitle('Tips for accurate results', 'info', 'mango')}
      <ul class="pretty-list">
        <li>Photograph <b>one</b> leaf or fruit, filling most of the frame.</li>
        <li>Use a <b>plain, light background</b> (paper, table). The models were trained this way.</li>
        <li>Use daylight; avoid blur, shadows and flash glare.</li>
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
    <h1 class="page-title">What do you want to scan?</h1>
    <p class="muted on-glass">Choose fruit or leaf, then photograph one fruit or one leaf.</p>
    ${option('fruit', 'mango-art', 'Mango fruit', 'Healthy or diseased, possible disease, and harvest readiness')}
    ${option('leaf', 'leaf-art', 'Mango leaf', 'Healthy or diseased, and the possible disease or pest')}`;
}

views.scan = async (mode) => {
  if (mode !== 'fruit' && mode !== 'leaf') return scanSelection();
  const live = cameraSupported();
  views.scan.mount = () => mountScan(mode, live);
  return `
    ${scannerModeToggle(mode)}
    ${cameraViewfinder(mode, live)}
    ${cameraControls(live)}
    <p class="hint">${mode === 'leaf'
      ? 'Detects: Anthracnose, Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold, or Healthy.'
      : 'Detects: Anthracnose, Bacterial black spot, Scab, Stem-end rot, or Healthy. Also estimates harvest readiness from the maturity stage and grades quality.'}</p>`;
};

// The variety model (8 Pakistani varieties only) is not run: it cannot recognise Philippine varieties.
const SCAN_TASKS = { leaf: ['leaf'], fruit: ['fruit_disease', 'fruit_grade', 'ripeness'] };

async function mountScan(mode, live) {
  const busy = document.getElementById('busy');
  const busyText = document.getElementById('busyText');
  const controls = [...document.querySelectorAll('#shutter, #pick, #snap')];
  let working = false;
  const setBusy = (text) => {
    busy.hidden = !text;
    if (text) busyText.textContent = text;
    controls.forEach((c) => { c.disabled = !!text; });
  };

  const modelsReady = Promise.all(['gate', ...SCAN_TASKS[mode]].map(loadModel));
  modelsReady.catch((e) => toast(`Could not load the AI model: ${e.message}`));

  const video = document.getElementById('video');
  const showCameraProblem = (text) => {
    document.getElementById('viewfinder')?.classList.add('nocam');
    const msg = document.getElementById('nocamMsg');
    if (msg) { msg.hidden = false; document.getElementById('nocamText').textContent = text; }
  };
  if (live) {
    startCamera(video).catch((e) => {
      const denied = e.name === 'NotAllowedError';
      showCameraProblem(denied
        ? 'Camera permission was denied. Allow camera access in your browser settings, or use Gallery.'
        : 'The camera is not available on this device. Use Gallery to pick a photo.');
      toast(denied ? 'Camera permission denied. You can still use Gallery.' : `Camera unavailable: ${e.message}`);
    });
  }

  const closeNotice = () => document.getElementById('gateNotice')?.remove();

  /** Asks before analysing a photo that the gate model thinks is not what this mode expects. */
  function askAboutPhoto(source, gate) {
    const what = mode === 'leaf' ? 'leaf' : 'fruit';
    const other = mode === 'leaf' ? 'fruit' : 'leaf';
    const wrongMode = gate.label === GATE_EXPECTED[other];
    closeNotice();
    document.body.insertAdjacentHTML('beforeend', gateNotice({
      title: wrongMode ? `This looks like a mango ${other}` : `This doesn't look like a mango ${what}`,
      text: wrongMode
        ? `The AI is ${pct(gate.prob)} sure this photo shows a mango ${other}, but you are in ${what} mode.`
        : `The AI is ${pct(gate.prob)} sure this is not a mango leaf or fruit. Photograph one mango ${what} on a plain, light background.`,
      buttons: [
        ...(wrongMode ? [{ id: 'switch', label: `Analyze as ${other}`, primary: true }] : []),
        { id: 'retake', label: 'Retake', primary: !wrongMode },
        { id: 'anyway', label: `Analyze as ${what} anyway` },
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
    if (working) return; // ignore extra taps while a photo is being processed
    working = true;
    const started = performance.now();
    try {
      setBusy('Analyzing…');
      await modelsReady;
      if (scanMode !== mode) await Promise.all(SCAN_TASKS[scanMode].map(loadModel));
      if (!skipCheck) {
        const gate = (await classify('gate', source)).preds[0];
        if (gate.label !== GATE_EXPECTED[scanMode] && gate.prob >= GATE_CUTOFF) {
          setBusy('');
          askAboutPhoto(source, gate);
          return; // `working` stays true until the user picks an option
        }
      }
      const [first, second, third] = await Promise.all(SCAN_TASKS[scanMode].map((t) => classify(t, source)));
      const scan = {
        mode: scanMode,
        time: Date.now(),
        ms: Math.round(performance.now() - started), // response time: preprocessing + classification
        thumb: thumbnail(source, 160),
        image: thumbnail(source, 720),
        // Heatmap of the main result: the leaf or fruit diagnosis.
        heat: heatmapImage(source, first.cam),
        ...(scanMode === 'leaf' ? { leaf: first.preds }
          : { disease: first.preds, grade: second.preds, ripeness: third.preds }),
      };
      scan.id = await saveScan(scan);
      location.hash = `#result/${scan.id}`;
    } catch (e) {
      console.error(e);
      toast(`Analysis failed: ${e.message}`);
      setBusy('');
      working = false;
    }
  }

  document.getElementById('shutter')?.addEventListener('click', () => {
    if (working) return;
    if (!video?.videoWidth) return toast('Camera is not ready yet.');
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
  if (!scan) return emptyState({ ic: 'question', text: 'Scan not found.', action: '<a class="btn primary" href="#home">Go home</a>' });
  const r = interpret(scan);
  const info = r.info;
  const what = scan.mode === 'leaf' ? 'leaf' : 'fruit';
  let body = '';

  if (r.status === 'unsure') {
    body += glassCard(`${cardTitle('Uncertain result', 'warn', 'warn')}
      <p>The AI's best guess is only ${pct(r.top.prob)} confident. Capture a clearer image or seek assistance from an agricultural specialist.</p>
      <ul class="pretty-list"><li>Photograph one ${what} on a plain, light background.</li><li>Move closer and use good daylight; avoid blur and shadows.</li></ul>`, 'warn-card');
  } else {
    body += glassCard(`${cardTitle('Condition description', 'info', 'mango')}
      <p>${esc(info.summary)}</p>
      ${info.cause ? `<p class="muted"><b>Cause:</b> ${esc(info.cause)}</p>` : ''}
      ${info.symptoms?.length ? `<h3>Signs to look for</h3><ul class="pretty-list">${info.symptoms.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}`);
  }

  if (scan.ripeness) body += harvestCard(scan.ripeness);

  body += `<a class="btn primary wide" href="#recommend/${scan.id}">${icon('clipboard')} ${r.status === 'unsure' ? 'What to do next' : 'View recommendations'}</a>`;

  if (scan.disease) body += gradeCard(scan.grade);

  if (scan.heat) {
    body += glassCard(`${cardTitle('Where the AI looked', 'search', 'mango')}
      <img class="heat-img" src="${scan.heat}" alt="Heatmap of the areas of the photo that influenced the result" width="320" height="320">
      <div class="heat-legend" aria-hidden="true"><span>Less</span><i></i><span>More influence</span></div>
      <p class="small">Red areas influenced the ${scan.mode === 'leaf' || scan.disease ? 'diagnosis' : 'quality grade'} the most.
      They should be on the spots, damage or skin of the ${what}.</p>
      <p class="muted small">If the red is mostly on the background, the AI may be judging the surface
      instead of the ${what}: retake the photo on a plain surface and trust this result less.</p>`, 'heat-card');
  }

  const nameLeaf = (l) => LEAF[l]?.name || l;
  const nameDisease = (l) => FRUIT_DISEASE[l]?.name || l;
  const [heading, preds, nameOf] = scan.mode === 'leaf' ? ['Top predictions', scan.leaf, nameLeaf]
    : scan.disease ? ['Top predictions', scan.disease, nameDisease]
      : ['Quality grade scores', scan.grade, nameGrade];
  body += glassCard(`${cardTitle(heading)}${barList(preds, nameOf)}`);

  if (scan.variety) { // scans saved before the variety card was retired
    const v = scan.variety[0];
    body += glassCard(`${cardTitle('Closest variety match', 'mango', 'mango')}
      <p><b>${esc(v.label)}</b> · ${pct(v.prob)}</p><p class="muted">${esc(VARIETY[v.label] || '')}</p>
      <p class="muted small">The variety model only knows 8 Pakistani varieties from the dataset. Local varieties such as
      Carabao or Pico are not in the training data, so treat this as a closest look-alike, not an identification.</p>`);
  }

  return `
    <figure class="result-photo"><img src="${scan.image}" alt="Scanned mango ${what}"></figure>
    ${detectionResultCard({
      status: r.status,
      statusText: STATUS_TEXT[r.status],
      title: r.title,
      prob: r.top.prob,
      note: `<p class="muted small meta">${scan.mode === 'leaf' ? 'Leaf' : 'Fruit'} scan · ${esc(new Date(scan.time).toLocaleString())}${
        scan.ms ? ` · analyzed in ${(scan.ms / 1000).toFixed(1)} s on this device` : ''}.
        Confidence is the model's own score, not a guarantee.</p>`,
    })}
    ${body}
    <div class="btn-row">
      <a class="btn glass-dark" href="#scan/${scan.mode}">${icon('scan')} Scan again</a>
      <button class="btn glass-dark" type="button" data-delete="${scan.id}">${icon('trash')} Delete</button>
    </div>`;
};

/** Recommendations screen (paper: FR6, Table III, Fig. 5 "Recommendation View"). */
views.recommend = async (id) => {
  const scan = await getScan(Number(id));
  if (!scan) return emptyState({ ic: 'question', text: 'Scan not found.', action: '<a class="btn primary" href="#home">Go home</a>' });
  const r = interpret(scan);
  const info = r.info;
  const what = scan.mode === 'leaf' ? 'leaf' : 'fruit';
  let body = '';

  if (r.status === 'unsure') {
    body += glassCard(`${cardTitle('Uncertain result', 'warn', 'warn')}
      <p>Capture a clearer image or seek assistance.</p>
      <ul class="pretty-list">
        <li>Photograph one ${what} filling most of the frame, on a plain, light background, in daylight.</li>
        <li>If the problem looks serious or spreads, show the ${what} to your Municipal Agriculture Office or an agricultural technician.</li>
      </ul>`, 'warn-card');
  } else if (info.status === 'healthy') {
    if (info.tips?.length) body += listCard({ title: 'Maintenance tips', ic: 'leaf', tone: 'ok', items: info.tips });
    if (info.prevention?.length) body += listCard({ title: 'Preventive measures', ic: 'check', tone: 'ok', items: info.prevention });
  } else {
    if (info.prevention?.length) body += listCard({ title: 'Preventive measures', ic: 'check', tone: 'ok', items: info.prevention });
    if (info.actions?.length) {
      body += listCard({
        title: 'Tips and suggested actions', ic: 'clipboard', tone: 'mango', items: info.actions, ordered: true,
        footer: `<p class="chem-note small">${icon('warn')} ${esc(CHEMICAL_NOTE)}</p>`,
      });
    }
    if (!info.prevention && !info.actions) body += glassCard(`<p>${esc(info.summary || '')}</p>`); // old grade-only scans
  }

  if (scan.ripeness && scan.ripeness[0].prob >= UNSURE) {
    const h = HARVEST[scan.ripeness[0].label];
    if (h) body += glassCard(`${cardTitle('Harvest', 'mango', 'mango')}<p><b>${esc(h.when)}.</b> ${esc(h.message)}</p>`);
  }

  if (r.status !== 'unsure' && info.sources?.length) {
    body += glassCard(`${cardTitle('Sources', 'doc')}
      <ul class="pretty-list small">${info.sources.map((k) => `<li>${esc(SOURCES[k] || k)}</li>`).join('')}</ul>
      <p class="muted small">These recommendations are for information only, may not cover every situation, and should be
      confirmed with agricultural specialists. AgriVision is a supplementary decision-support tool, not a replacement for
      professional diagnosis.</p>`);
  }

  return `
    <section class="result-head ${r.status} rec-head">
      <p class="muted small">Recommendations for this ${what}</p>
      <div class="result-status">${statusBadge(r.status, STATUS_TEXT[r.status], true)}</div>
      <h1>${esc(r.status === 'unsure' ? 'Uncertain result' : info.name)}</h1>
    </section>
    ${body}
    <div class="btn-row">
      <a class="btn glass-dark" href="#result/${scan.id}">${icon('back')} Back to result</a>
      <a class="btn primary" href="#scan/${scan.mode}">${icon('scan')} Scan again</a>
    </div>`;
};

const nameGrade = (l) => (GRADE[l] ? `${GRADE[l].label} (${GRADE[l].name})` : l);

/** Quality grade as a secondary card (fruit scans that have a disease result). */
function gradeCard(preds) {
  const top = preds[0];
  const info = GRADE[top.label];
  const head = top.prob < UNSURE
    ? `<p><b>Not sure</b> · best guess ${esc(nameGrade(top.label))}, ${pct(top.prob)}</p>`
    : `<p><b>${top.prob < CONFIDENT ? 'Likely ' : ''}${esc(nameGrade(top.label))}</b> · ${pct(top.prob)}</p>
      ${info ? `<p>${esc(info.summary)}</p>` : ''}`;
  return glassCard(`${cardTitle('Quality grade', 'doc', 'mango')}${head}${barList(preds, nameGrade)}
    <p class="muted small">Based on visible skin quality (Codex mango classes), not on taste or ripeness.</p>`);
}

const RIPENESS_ORDER = Object.keys(RIPENESS);
const ripeName = (l) => (RIPENESS[l] ? `${RIPENESS[l].name} (${RIPENESS[l].local})` : l);

/** Harvest readiness (paper: FR7, Table V), from the predicted maturity stage. */
function harvestCard(preds) {
  const top = preds[0];
  const sure = top.prob >= UNSURE;
  const h = HARVEST[top.label];
  const steps = RIPENESS_ORDER.map((k) => {
    const on = sure && k === top.label;
    return `<li class="${on ? 'on' : ''}"${on ? ' aria-current="step"' : ''}>${esc(RIPENESS[k].local)}</li>`;
  }).join('');
  const head = !sure || !h
    ? `<p class="harvest-when">${statusBadge('unsure', 'Uncertain result', true)}</p>
      <p>Capture a clearer image or seek assistance. Best guess: ${esc(ripeName(top.label))}, ${pct(top.prob)}.</p>`
    : `<p class="harvest-when">${statusBadge(h.status, h.when, true)}</p>
      <div class="harvest-eta"><span>Estimated time until harvest</span><b>${esc(h.eta)}</b></div>
      <p>${esc(h.message)}</p>
      <p class="muted small">Maturity stage: <b>${esc(h.stage)}</b> · skin colour ${esc(ripeName(top.label))}, ${pct(top.prob)}</p>`;
  return glassCard(`${cardTitle('Harvest readiness', 'mango', 'mango')}
    ${head}
    <ol class="ripe-scale" aria-label="Maturity stages from unripe to ripe">${steps}</ol>
    <details><summary>How to confirm the fruit is mature (BAFS)</summary>
      <ul class="pretty-list small">${MATURITY_CHECKS.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></details>
    <p class="muted small">Approximate: judged from skin colour only. Variety, weather and orchard practices also affect
    maturity. To be validated by agricultural specialists.</p>`, 'harvest');
}

views.history = async (filter = 'all') => {
  filter = ['leaf', 'fruit'].includes(filter) ? filter : 'all';
  const scans = (await allScans()).filter((s) => filter === 'all' || s.mode === filter);
  views.history.mount = () => mountHistorySearch();
  return `
    <div class="row-between page-head"><h1 class="page-title">Scan history</h1>
      ${scans.length ? `<button class="btn small glass-dark" type="button" id="clearAll">${icon('trash')} Clear all</button>` : ''}</div>
    ${segmented([
      { href: '#history/all', label: 'All', selected: filter === 'all' },
      { href: '#history/leaf', label: 'Leaves', ic: 'leaf', selected: filter === 'leaf' },
      { href: '#history/fruit', label: 'Fruits', ic: 'mango', selected: filter === 'fruit' },
    ], 'Filter scans', 'small')}
    ${scans.length ? `
      <label class="search">${icon('search')}<span class="sr-only">Search scans by result</span>
        <input type="search" id="historySearch" placeholder="Search results, e.g. Anthracnose" autocomplete="off"></label>
      ${glassCard(`<ul class="scan-list" id="historyList">${scans.map(scanItem).join('')}</ul>
        <p class="muted small center" id="noMatch" hidden>No scans match your search.</p>`, 'list-card')}`
      : emptyState({ ic: 'history', text: filter === 'all' ? 'No scans yet.' : `No ${filter} scans yet.`, action: `<a class="btn primary" href="#scan/${filter === 'fruit' ? 'fruit' : 'leaf'}">Start scanning</a>` })}
    <p class="muted small center on-glass">History is stored only on this device.</p>`;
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
      if (!r.ok) throw new Error(`could not load dataset information (HTTP ${r.status})`);
      return r.json();
    }),
    ...Object.keys(TASK_KIND).map((t) => fetch(`models/${t}/metrics.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)),
  ]);
  const byTask = Object.fromEntries(metrics.filter(Boolean).map((m) => [m.task, m]));
  const shown = datasets.filter((d) => filter === 'all' || TASK_KIND[d.task] === filter);
  return `
    <h1 class="page-title">Datasets & models</h1>
    <p class="muted on-glass">Every model is trained on a mango photo dataset and evaluated on a held-out test set it never saw during training.
    Augmented copies and near-duplicate photos are kept in the same split to avoid inflated scores.</p>
    ${segmented([
      { href: '#datasets/all', label: 'All', selected: filter === 'all' },
      { href: '#datasets/leaf', label: 'Leaf', ic: 'leaf', selected: filter === 'leaf' },
      { href: '#datasets/fruit', label: 'Fruit', ic: 'mango', selected: filter === 'fruit' },
    ], 'Filter datasets', 'small')}
    ${shown.length ? shown.map((d) => datasetCard(d, byTask[d.task])).join('') : emptyState({ ic: 'data', text: 'No datasets in this category.' })}`;
};

function sessionNote(d) {
  const caps = Object.values(d.capture || {}).filter((c) => c.sessions);
  if (!caps.length) return '';
  const range = (k) => `${Math.min(...caps.map((c) => c[k]))}–${Math.max(...caps.map((c) => c[k]))}`;
  return `<li>Shooting sessions per class: ${range('sessions')} over ${range('days')} day(s).
    Test photos come from the same sessions as training photos, so test accuracy is optimistic
    for photos taken elsewhere.</li>`;
}

function datasetCard(d, m) {
  const max = Math.max(...Object.values(d.counts));
  const cm = m?.confusion_matrix;
  const kind = { leaf: 'Leaf', fruit: 'Fruit', check: 'Mango check' }[TASK_KIND[d.task]] || 'Fruit';
  return glassCard(`
    <div class="dataset-head">
      <img src="icons/${kind === 'Leaf' ? 'leaf-art' : 'mango-art'}.svg" alt="" width="40" height="40">
      <div><span class="kind">${kind}</span><h2>${esc(d.title)}</h2></div>
    </div>
    ${d.task === 'fruit_variety' ? '<p class="warn-text small">Not used in scans: it only knows 8 Pakistani varieties, not Philippine ones.</p>' : ''}
    <p class="small">${d.kaggle ? `<a href="${d.kaggle}" target="_blank" rel="noopener">${esc(d.kaggle.replace('https://www.', ''))}</a>` : esc(d.source || 'Source not recorded')} · ${esc(d.license)}</p>
    ${m ? `<div class="stats">
      <div class="stat ok"><span class="stat-label">Test accuracy</span><b>${pct(m.test_accuracy)}</b></div>
      <div class="stat"><span class="stat-label">Macro F1</span><b>${m.test_macro_f1.toFixed(3)}</b></div>
      <div class="stat"><span class="stat-label">Test images</span><b>${m.split.test}</b></div></div>` : '<p class="warn-text">Model not trained yet.</p>'}
    <h3>Images per class (${d.total_images} total)</h3>
    <ul class="bars counts">${Object.entries(d.counts).map(([c, n]) => `<li><span>${esc(c.replace(/_/g, ' '))}</span><b>${n}</b><i aria-hidden="true" style="--w:${(n / max) * 100}%"></i></li>`).join('')}</ul>
    <details><summary>Data quality checks</summary><ul class="small">
      <li>Unique source photos: ${d.unique_source_photos} (${d.augmented_copies} augmented copies)</li>
      <li>Corrupt files: ${d.corrupt_files.length}</li>
      <li>Exact duplicates: ${d.exact_duplicate_sets} sets (${d.exact_duplicate_cross_class} across classes)</li>
      <li>Near-duplicate pairs: ${d.near_duplicate_pairs} (${d.near_duplicate_cross_class_count} across classes)</li>
      <li>Common image sizes: ${Object.keys(d.image_sizes_top5).slice(0, 3).join(', ')}</li>
      ${sessionNote(d)}</ul></details>
    ${m ? `<details><summary>Model & evaluation</summary><ul class="small">
      <li>${esc(m.architecture)}, input ${m.input_size}×${m.input_size}</li>
      <li>Split (train/val/test): ${m.split.train} / ${m.split.val} / ${m.split.test}, seed ${m.seed}</li>
      <li>${esc(m.split_method)}</li><li>Trained ${esc(m.trained_at.slice(0, 10))}</li></ul>
      <div class="table-wrap"><table><thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th></tr></thead><tbody>
      ${m.classes.map((c) => `<tr><td>${esc(c)}</td><td>${m.per_class[c].precision.toFixed(2)}</td><td>${m.per_class[c].recall.toFixed(2)}</td><td>${m.per_class[c]['f1-score'].toFixed(2)}</td></tr>`).join('')}
      </tbody></table></div>
      <figure class="heat-fig"><p class="small muted">Where the model looks (Grad-CAM) on held-out test photos. Red = most influence on the prediction.</p>
        <a href="data/heatmaps/${esc(d.task)}.jpg" target="_blank" rel="noopener"><img class="heat-sheet" src="data/heatmaps/${esc(d.task)}.jpg"
        alt="Grad-CAM heatmaps for ${esc(d.title)}" loading="lazy" onerror="this.closest('figure').remove()"></a>
        <p class="small muted">Tap to open full size.</p></figure>
      <p class="small muted">Confusion matrix (rows = actual, columns = predicted)</p>
      <div class="table-wrap"><table class="cm"><thead><tr><th></th>${m.classes.map((_, j) => `<th>${j + 1}</th>`).join('')}</tr></thead><tbody>
      ${cm.map((row, i) => `<tr><th title="${esc(m.classes[i])}">${i + 1}. ${esc(m.classes[i])}</th>${row.map((v, j) => `<td class="${i === j ? 'diag' : v ? 'off' : ''}">${v}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div></details>` : ''}
    <p class="small muted cite">${esc(d.citation)}</p>`, 'dataset');
}

views.about = async () => `
  <h1 class="page-title">About AgriVision</h1>
  ${glassCard(`${cardTitle('AgriVision: Mango Fruit and Leaf Health Monitoring System', 'mango', 'mango')}
    <p>A mobile application that lets you scan a mango fruit or leaf and uses AI-based image classification to tell whether
    it is healthy or diseased. When a disease is detected it shows the possible disease with tips, preventive measures and
    suggested treatment actions; when healthy, maintenance tips. For fruits it also estimates harvest readiness.</p>
    <p class="muted small">For anyone who takes care of mango trees: farmers, growers, home gardeners and students.</p>`)}
  ${glassCard(`${cardTitle('How it works', 'info', 'mango')}<ol class="pretty-list">
    <li><b>Input:</b> a photo of a mango fruit or leaf, captured with the camera or chosen from the gallery.</li>
    <li><b>Image preprocessing:</b> the photo is resized and normalized on your phone.</li>
    <li><b>AI classification:</b> MobileNetV3 models (ONNX Runtime Web) check that it is a mango, then predict the health
      condition and, for fruits, the maturity stage. Photos never leave your phone.</li>
    <li><b>Recommendation component:</b> the result is matched with condition information, preventive measures, tips and
      suggested actions (based on BAFS and NHB guidance), and the maturity stage with a harvest estimate.</li>
    <li><b>Output:</b> the possible condition, its description, recommendations and, for fruits, harvest readiness. Scans are
      kept in your on-device history.</li></ol>`)}
  ${glassCard(`${cardTitle('Limitations', 'warn', 'warn')}<ul class="pretty-list">
    <li>Leaf images in the training set are single leaves on plain backgrounds; photos of whole trees are not supported.</li>
    <li>Supports mango fruits and leaves only. Fruit: Anthracnose, Bacterial black spot, Scab, Stem-end rot. Leaf: Anthracnose,
      Bacterial black spot, Cutting weevil, Die back, Gall midge, Powdery mildew, Sooty mold. Other problems may be shown as
      the closest of these.</li>
    <li>Fruit photos in the training sets are single fruits on plain backgrounds, mostly from India and Pakistan.</li>
    <li>Variety is not identified: the only variety dataset has 8 Pakistani varieties, not Carabao, Pico or other local ones.</li>
    <li>Ripeness is judged from skin colour only. Varieties that stay green when ripe can be rated less ripe than they are.</li>
    <li>Accuracy can be affected by lighting, camera quality, image orientation and clarity.</li>
    <li>The harvest estimate is approximate: variety, weather and orchard practices also affect maturity.</li>
    <li>No laboratory, soil or chemical testing is done. Recommendations are for information only and should be confirmed
      with agricultural specialists before chemical treatments are applied.</li>
    <li>AgriVision gives a preliminary assessment and does not replace professional diagnosis by agricultural specialists.</li></ul>`)}`;

// ------------------------------------------------------------------ router
const TOP = new Set(['home', 'scan', 'history', 'datasets']);

async function route() {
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
  $view.setAttribute('aria-busy', 'true');
  $view.innerHTML = loadingState();
  try {
    views[view].mount = null;
    $view.innerHTML = await views[view](arg && decodeURIComponent(arg));
    views[view].mount?.(); // wire up event listeners once the HTML is in the page
  } catch (e) {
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
  if (del && confirm('Delete this scan?')) {
    await deleteScan(Number(del.dataset.delete));
    toast('Scan deleted');
    location.hash = '#history';
  }
  if (e.target.closest('#clearAll') && confirm('Delete all scan history on this device?')) {
    await clearScans();
    toast('History cleared');
    route();
  }
});

window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.type === 'offline-ready' && !e.data.failed && !localStorage.getItem('offlineReadyShown')) {
      localStorage.setItem('offlineReadyShown', '1');
      toast('All scan types are now available offline.');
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
