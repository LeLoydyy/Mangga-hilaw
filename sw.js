// Offline support: the app shell is precached on install. Models, the AI runtime and the
// Datasets page files are downloaded in the background once the app has loaded (see
// OFFLINE_EXTRAS), and are otherwise cached the first time they are used.
// Bump VERSION whenever files change.
const VERSION = 'agrivision-v18';

const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/classifier.js',
  'js/camera.js',
  'js/history.js',
  'js/i18n.js',
  'js/lang/fil.js',
  'js/lang/ceb.js',
  'js/knowledge.js',
  'js/ui.js',
  'icons/icon.svg',
  'icons/mango-art.svg',
  'icons/leaf-art.svg',
  'icons/icon-192.png',
  'vendor/ort/ort.wasm.min.js',
];

// Everything a scan or the Datasets page needs, about 100 MB. Not part of install, so a slow
// connection never blocks the app from installing; app.js asks for it when the phone is not
// on mobile data or data saver.
const TASKS = ['gate', 'leaf', 'fruit_disease', 'fruit_grade', 'fruit_variety', 'ripeness'];
const SCAN_TASKS = TASKS.filter((t) => t !== 'fruit_variety'); // variety model is not used in scans
const SUPPLEMENTAL_TASKS = ['leaf_binary', 'fruit_disease_expanded'];
const OFFLINE_EXTRAS = [
  'vendor/ort/ort-wasm-simd-threaded.mjs',
  'vendor/ort/ort-wasm-simd-threaded.wasm',
  ...[...SCAN_TASKS, ...SUPPLEMENTAL_TASKS].map((t) => `models/${t}/model.onnx`),
  ...[...TASKS, ...SUPPLEMENTAL_TASKS].flatMap((t) => ['labels.json', 'metrics.json'].map((f) => `models/${t}/${f}`)),
  'data/datasets.json',
  ...TASKS.map((t) => `data/heatmaps/${t}.jpg`),
  'icons/icon-512.png',
];

/** Downloads the missing extras one by one (resumes where it stopped on the next app load). */
async function cacheExtras(client) {
  const cache = await caches.open(VERSION);
  let failed = 0;
  for (const path of OFFLINE_EXTRAS) {
    const req = new Request(new URL(path, self.registration.scope));
    if ((await cache.match(req, { ignoreSearch: true }))?.ok) continue;
    try {
      const res = await fetch(req);
      if (res.ok) await cache.put(req, res); else failed++;
    } catch {
      failed++;
    }
  }
  client?.postMessage({ type: 'offline-ready', failed });
}

self.addEventListener('message', (e) => {
  if (e.data?.type === 'cache-models') e.waitUntil(cacheExtras(e.source));
});

self.addEventListener('install', (e) => {
  // cache: 'reload' skips the browser's HTTP cache (GitHub Pages allows 10 minutes), so a new
  // version never saves an old copy of a file.
  const fresh = SHELL.map((u) => new Request(new URL(u, self.registration.scope), { cache: 'reload' }));
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  // Keep each model, its labels and metadata on the same release. Retain the
  // last successful dataset listing if the server is temporarily unavailable.
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = e.request.mode === 'navigate'
      ? await cache.match(new URL('index.html', self.registration.scope))
      : await cache.match(e.request, { ignoreSearch: true });
    const cached = hit?.ok ? hit : null;
    const freshListing = url.pathname.endsWith('/data/datasets.json');
    if (cached && !freshListing) return cached;
    try {
      const response = await fetch(e.request);
      if (!response.ok) return cached ?? response;
      e.waitUntil(cache.put(e.request, response.clone()).catch(() => {}));
      return response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
