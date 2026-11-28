import { classify, heatmapImage, loadModel } from './classifier.js';
import { cameraSupported, captureFrame, fileToImage, startCamera, stopCamera, thumbnail } from './camera.js';
import { allScans, clearScans, deleteScan, getScan, saveScan } from './history.js';
import { GRADE, LEAF, STATUS_TEXT, VARIETY } from './knowledge.js';

// Below this top-class probability the app refuses to give a diagnosis.
const UNSURE = 0.5;
// Between UNSURE and this value the diagnosis is phrased as "likely".
const CONFIDENT = 0.75;

const $view = document.getElementById('view');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const pct = (p) => `${(p * 100).toFixed(p >= 0.995 || p < 0.005 ? 0 : 1)}%`;
const icon = (id) => `<svg class="ico"><use href="#i-${id}"/></svg>`;
const fmtDate = (t) => new Date(t).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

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
  const top = scan.grade[0];
  const info = GRADE[top.label] || { name: top.label, label: top.label, status: 'warn', summary: '' };
  if (top.prob < UNSURE) return { status: 'unsure', title: 'Not sure', top, info };
  return { status: info.status, title: `${top.prob < CONFIDENT ? 'Likely ' : ''}${info.label} (${info.name})`, top, info };
}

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
      <h1>Check your mango's health in seconds</h1>
      <p>Take a photo of a mango <b>leaf</b> or <b>fruit</b>. The AI runs on your phone and works offline.</p>
    </section>
    <div class="scan-cards">
      <a class="scan-card leaf" href="#scan/leaf">${icon('leaf')}<b>Scan a leaf</b><span>Detects 7 diseases & pests</span></a>
      <a class="scan-card fruit" href="#scan/fruit">${icon('mango')}<b>Scan a fruit</b><span>Grades quality & defects</span></a>
    </div>
    <section class="card">
      <h2>Monitoring summary</h2>
      <div class="stats">
        <div><b>${scans.length}</b><span>Total scans</span></div>
        <div class="ok"><b>${counts.healthy}</b><span>Healthy</span></div>
        <div class="bad"><b>${counts.issues}</b><span>With issues</span></div>
      </div>
    </section>
    ${scans.length ? `<section class="card"><div class="row-between"><h2>Recent scans</h2><a href="#history">See all</a></div>
      <ul class="scan-list">${scans.slice(0, 3).map(scanRow).join('')}</ul></section>` : ''}
    <section class="card tips">
      <h2>Tips for accurate results</h2>
      <ul>
        <li>Photograph <b>one</b> leaf or fruit, filling most of the frame.</li>
        <li>Use a <b>plain, light background</b> (paper, table). The models were trained this way.</li>
        <li>Use daylight; avoid blur, shadows and flash glare.</li>
      </ul>
    </section>`;
};

function scanRow(s) {
  const r = interpret(s);
  return `<li><a href="#result/${s.id}">
    <img src="${s.thumb}" alt="" loading="lazy">
    <span class="grow"><b>${esc(r.title)}</b><small>${s.mode === 'leaf' ? 'Leaf' : 'Fruit'} · ${fmtDate(s.time)}</small></span>
    <span class="badge ${r.status}">${STATUS_TEXT[r.status]}</span></a></li>`;
}

views.scan = async (mode = 'leaf') => {
  mode = mode === 'fruit' ? 'fruit' : 'leaf';
  const live = cameraSupported();
  views.scan.mount = () => mountScan(mode, live);
  return `
    <div class="segmented" role="tablist">
      <a href="#scan/leaf" role="tab" aria-selected="${mode === 'leaf'}">${icon('leaf')} Leaf</a>
      <a href="#scan/fruit" role="tab" aria-selected="${mode === 'fruit'}">${icon('mango')} Fruit</a>
    </div>
    <div class="viewfinder ${live ? '' : 'nocam'}">
      ${live ? '<video id="video" playsinline muted></video>' : ''}
      <div class="guide"><span>Place the ${mode} inside the frame</span></div>
      ${live ? '' : `<div class="nocam-msg">${icon('camera')}<p>Tap <b>Take photo</b> to open your camera.</p></div>`}
      <div class="busy" id="busy" hidden><div class="spinner"></div><p id="busyText">Loading AI model…</p></div>
    </div>
    <div class="scan-actions">
      <label class="btn ghost">${icon('image')} Gallery<input type="file" accept="image/*" id="pick" hidden></label>
      ${live
        ? '<button class="shutter" id="shutter" aria-label="Capture photo"></button>'
        : `<label class="btn primary">${icon('camera')} Take photo<input type="file" accept="image/*" capture="environment" id="snap" hidden></label>`}
      <span class="spacer"></span>
    </div>
    <p class="hint">${mode === 'leaf'
      ? 'Detects: Anthracnose, Bacterial Canker, Cutting Weevil, Die Back, Gall Midge, Powdery Mildew, Sooty Mould, or Healthy.'
      : 'Grades the fruit as Extra Class, Class I or Class II based on visible skin defects, and suggests the closest variety.'}</p>`;
};

async function mountScan(mode, live) {
  const tasks = mode === 'leaf' ? ['leaf'] : ['fruit_grade', 'fruit_variety'];
  const busy = document.getElementById('busy');
  const busyText = document.getElementById('busyText');
  const setBusy = (text) => { busy.hidden = !text; if (text) busyText.textContent = text; };

  const modelsReady = Promise.all(tasks.map(loadModel));
  modelsReady.catch((e) => toast(`Could not load the AI model: ${e.message}`));

  const video = document.getElementById('video');
  if (live) {
    startCamera(video).catch((e) => {
      toast(e.name === 'NotAllowedError' ? 'Camera permission denied. You can still use Gallery.' : `Camera unavailable: ${e.message}`);
    });
  }

  async function analyze(source) {
    try {
      setBusy('Analyzing…');
      await modelsReady;
      const [first, second] = await Promise.all(tasks.map((t) => classify(t, source)));
      const scan = {
        mode,
        time: Date.now(),
        thumb: thumbnail(source, 160),
        image: thumbnail(source, 720),
        // Heatmap of the main result: the leaf diagnosis, or the fruit's quality grade.
        heat: heatmapImage(source, first.cam),
        ...(mode === 'leaf' ? { leaf: first.preds } : { grade: first.preds, variety: second.preds }),
      };
      scan.id = await saveScan(scan);
      location.hash = `#result/${scan.id}`;
    } catch (e) {
      console.error(e);
      toast(`Analysis failed: ${e.message}`);
      setBusy('');
    }
  }

  document.getElementById('shutter')?.addEventListener('click', () => {
    if (!video?.videoWidth) return toast('Camera is not ready yet.');
    const frame = captureFrame(video);
    stopCamera();
    analyze(frame);
  });
  for (const id of ['pick', 'snap']) {
    document.getElementById(id)?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try { stopCamera(); analyze(await fileToImage(file)); } catch (err) { toast(err.message); }
    });
  }
}

function barList(preds, nameOf, n = 3) {
  return `<ul class="bars">${preds.slice(0, n).map((p) => `
    <li><span>${esc(nameOf(p.label))}</span><b>${pct(p.prob)}</b>
    <i style="--w:${(p.prob * 100).toFixed(1)}%"></i></li>`).join('')}</ul>`;
}

views.result = async (id) => {
  const scan = await getScan(Number(id));
  if (!scan) return `<div class="empty"><p>Scan not found.</p><a class="btn primary" href="#home">Go home</a></div>`;
  const r = interpret(scan);
  const info = r.info;
  let body = '';

  if (r.status === 'unsure') {
    body += `<section class="card warn-card"><h2>We couldn't identify this clearly</h2>
      <p>The AI's best guess is only ${pct(r.top.prob)} confident. This can happen when the photo is blurry,
      the background is busy, or the image is not a mango ${scan.mode}.</p>
      <ul><li>Retake with one ${scan.mode} on a plain background.</li><li>Move closer and use good daylight.</li></ul></section>`;
  } else {
    body += `<section class="card"><h2>About this result</h2><p>${esc(info.summary)}</p>
      ${info.cause ? `<p class="muted"><b>Cause:</b> ${esc(info.cause)}</p>` : ''}</section>`;
    if (info.symptoms?.length) body += `<section class="card"><h2>Signs to look for</h2><ul>${info.symptoms.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>`;
    if (info.actions?.length) body += `<section class="card"><h2>What to do</h2><ol>${info.actions.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      ${info.status !== 'healthy' ? '<p class="muted small">For pesticide choice and dosage, consult your local agriculturist or Department of Agriculture office.</p>' : ''}</section>`;
  }

  if (scan.heat) {
    const what = scan.mode === 'leaf' ? 'the leaf' : 'the fruit';
    body += `<section class="card heat-card"><h2>Where the AI looked</h2>
      <img src="${scan.heat}" alt="Heatmap of the areas that influenced the result" width="320" height="320">
      <div class="heat-legend" aria-hidden="true"><span>Less</span><i></i><span>More influence</span></div>
      <p class="small">Red areas influenced the ${scan.mode === 'leaf' ? 'diagnosis' : 'quality grade'} the most.
      They should be on the spots, damage or skin of ${what}.</p>
      <p class="muted small">If the red is mostly on the background, the AI may be judging the surface
      instead of ${what}: retake the photo on a plain surface and trust this result less.</p></section>`;
  }

  const nameLeaf = (l) => LEAF[l]?.name || l;
  const nameGrade = (l) => (GRADE[l] ? `${GRADE[l].label} (${GRADE[l].name})` : l);
  body += `<section class="card"><h2>${scan.mode === 'leaf' ? 'Top predictions' : 'Quality grade scores'}</h2>
    ${barList(scan.mode === 'leaf' ? scan.leaf : scan.grade, scan.mode === 'leaf' ? nameLeaf : nameGrade)}</section>`;

  if (scan.mode === 'fruit') {
    const v = scan.variety[0];
    body += `<section class="card"><h2>Closest variety match</h2>
      <p><b>${esc(v.label)}</b> · ${pct(v.prob)}</p><p class="muted">${esc(VARIETY[v.label] || '')}</p>
      <p class="muted small">The variety model only knows 8 Pakistani varieties from the dataset. Local varieties such as
      Carabao or Pico are not in the training data, so treat this as a closest look-alike, not an identification.</p></section>`;
  }

  return `
    <figure class="result-photo"><img src="${scan.image}" alt="Scanned ${scan.mode}"></figure>
    <section class="result-head ${r.status}">
      <span class="badge ${r.status}">${STATUS_TEXT[r.status]}</span>
      <h1>${esc(r.title)}</h1>
      <div class="meter" aria-label="Confidence ${pct(r.top.prob)}"><i style="--w:${(r.top.prob * 100).toFixed(1)}%"></i></div>
      <p class="muted small">Confidence ${pct(r.top.prob)} · ${scan.mode === 'leaf' ? 'Leaf' : 'Fruit'} scan · ${fmtDate(scan.time)}</p>
    </section>
    ${body}
    <div class="btn-row">
      <a class="btn primary" href="#scan/${scan.mode}">${icon('scan')} Scan again</a>
      <button class="btn ghost" data-delete="${scan.id}">${icon('trash')} Delete</button>
    </div>`;
};

views.history = async (filter = 'all') => {
  const scans = (await allScans()).filter((s) => filter === 'all' || s.mode === filter);
  const chip = (f, label) => `<a href="#history/${f}" role="tab" aria-selected="${filter === f}">${label}</a>`;
  return `
    <div class="row-between"><h1 class="page-title">Scan history</h1>
      ${scans.length ? '<button class="btn small ghost" id="clearAll">Clear all</button>' : ''}</div>
    <div class="segmented small">${chip('all', 'All')}${chip('leaf', 'Leaves')}${chip('fruit', 'Fruits')}</div>
    ${scans.length ? `<ul class="scan-list card">${scans.map(scanRow).join('')}</ul>`
      : `<div class="empty">${icon('history')}<p>No scans yet.</p><a class="btn primary" href="#scan/leaf">Start scanning</a></div>`}
    <p class="muted small center">History is stored only on this device.</p>`;
};

views.datasets = async () => {
  const [datasets, ...metrics] = await Promise.all([
    fetch('data/datasets.json').then((r) => r.json()),
    ...['leaf', 'fruit_grade', 'fruit_variety'].map((t) => fetch(`models/${t}/metrics.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null)),
  ]);
  const byTask = Object.fromEntries(metrics.filter(Boolean).map((m) => [m.task, m]));
  return `
    <h1 class="page-title">Datasets & models</h1>
    <p class="muted">Every model is trained on a public Kaggle dataset and evaluated on a held-out test set it never saw during training.
    Augmented copies and near-duplicate photos are kept in the same split to avoid inflated scores.</p>
    ${datasets.map((d) => datasetCard(d, byTask[d.task])).join('')}`;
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
  return `<section class="card dataset">
    <h2>${esc(d.title)}</h2>
    <p class="small"><a href="${d.kaggle}" target="_blank" rel="noopener">${esc(d.kaggle.replace('https://www.', ''))}</a> · ${esc(d.license)}</p>
    ${m ? `<div class="stats">
      <div class="ok"><b>${pct(m.test_accuracy)}</b><span>Test accuracy</span></div>
      <div><b>${m.test_macro_f1.toFixed(3)}</b><span>Macro F1</span></div>
      <div><b>${m.split.test}</b><span>Test images</span></div></div>` : '<p class="warn-text">Model not trained yet.</p>'}
    <h3>Images per class (${d.total_images} total)</h3>
    <ul class="bars counts">${Object.entries(d.counts).map(([c, n]) => `<li><span>${esc(c)}</span><b>${n}</b><i style="--w:${(n / max) * 100}%"></i></li>`).join('')}</ul>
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
    <p class="small muted cite">${esc(d.citation)}</p>
  </section>`;
}

views.about = async () => `
  <h1 class="page-title">About Agrivision</h1>
  <section class="card"><h2>Agrivision: Mango Fruit and Leaf Health Monitoring System</h2>
    <p>A mobile web app that helps mango growers check the health of leaves and fruits with a phone camera.</p></section>
  <section class="card"><h2>How it works</h2><ol>
    <li>You take or upload a photo of a mango leaf or fruit.</li>
    <li>A MobileNetV3 neural network, fine-tuned on public mango datasets, runs <b>directly on your phone</b> (ONNX Runtime Web).</li>
    <li>The app shows the most likely condition, its confidence, and recommended actions.</li>
    <li>Results are saved in your on-device history for monitoring over time.</li></ol></section>
  <section class="card"><h2>Limitations</h2><ul>
    <li>Leaf images in the training set are single leaves on plain backgrounds; photos of whole trees are not supported.</li>
    <li>The fruit model grades visible skin quality (Extra Class / Class I / Class II). It does not name specific fruit diseases.</li>
    <li>Variety prediction covers only 8 Pakistani varieties from the dataset.</li>
    <li>Results are decision support, not a replacement for an agriculturist's diagnosis.</li></ul></section>`;

// ------------------------------------------------------------------ router
const TOP = new Set(['home', 'scan', 'history', 'datasets']);

async function route() {
  const [name = 'home', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const view = views[name] ? name : 'home';
  if (view !== 'scan') stopCamera();
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === view));
  document.getElementById('backBtn').hidden = TOP.has(view);
  try {
    views[view].mount = null;
    $view.innerHTML = await views[view](arg && decodeURIComponent(arg));
    views[view].mount?.(); // wire up event listeners once the HTML is in the page
  } catch (e) {
    console.error(e);
    $view.innerHTML = `<div class="empty"><p>Something went wrong: ${esc(e.message)}</p><a class="btn primary" href="#home">Go home</a></div>`;
  }
  $view.dataset.view = view;
  window.scrollTo(0, 0);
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
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Service worker not registered', e));
}
