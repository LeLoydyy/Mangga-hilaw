// Runs the exported ONNX models in the browser with ONNX Runtime Web (WASM backend).
// Photos never leave the phone.
/* global ort */

ort.env.wasm.wasmPaths = new URL('../vendor/ort/', import.meta.url).href;
// Multi-threading needs cross-origin isolation (COOP/COEP headers); fall back to one thread.
ort.env.wasm.proxy = true; // run the AI in a background worker so the screen keeps responding
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;

const cache = new Map();

async function fetchJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
}

// Download progress of the model files, so the app can show "Downloading AI models… 45%" the first
// time instead of a frozen "Analyzing…" (each model is about 8.5 MB; after that they come from the
// offline copy in a moment).
const progress = new Map(); // task -> { loaded, total }
const listeners = new Set();
/** Calls fn({ loaded, total }) in bytes, summed over every model being loaded. Returns an unsubscribe function. */
export function onDownloadProgress(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function report() {
  let loaded = 0, total = 0;
  for (const p of progress.values()) { loaded += p.loaded; total += p.total; }
  listeners.forEach((fn) => fn({ loaded, total }));
}

async function fetchModel(url, task) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  // Content-Length can be the compressed size, so it is only used for the percentage.
  const total = Number(r.headers.get('Content-Length')) || 0;
  if (!r.body || !total) return new Uint8Array(await r.arrayBuffer());
  const reader = r.body.getReader();
  const chunks = [];
  let loaded = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    progress.set(task, { loaded: Math.min(loaded, total), total });
    report();
  }
  progress.set(task, { loaded: total, total });
  const buf = new Uint8Array(loaded);
  let at = 0;
  for (const c of chunks) { buf.set(c, at); at += c.length; }
  return buf;
}

/** Loads (once) the model, labels and metrics for a task: 'leaf' | 'fruit_disease' | 'gate' | ... */
export function loadModel(task) {
  if (!cache.has(task)) {
    const base = new URL(`../models/${task}/`, import.meta.url).href;
    const p = Promise.all([
      fetchModel(base + 'model.onnx', task).then((bytes) => ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] })),
      fetchJSON(base + 'labels.json'),
      fetchJSON(base + 'metrics.json'),
    ]).then(([session, labels, metrics]) => ({ session, labels, metrics }));
    p.catch(() => cache.delete(task)); // allow retry after a network error
    cache.set(task, p);
  }
  return cache.get(task);
}

/**
 * Downscale in halving steps before the final resize. A single big drawImage() step
 * aliases badly on 12 MP phone photos, while training images were resized with
 * PIL's antialiased filter.
 */
function resizeShortSide(src, w, h, target) {
  let canvas = src, cw = w, ch = h;
  while (Math.min(cw, ch) / 2 >= target) {
    const c = document.createElement('canvas');
    c.width = Math.round(cw / 2);
    c.height = Math.round(ch / 2);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(canvas, 0, 0, c.width, c.height);
    canvas = c; cw = c.width; ch = c.height;
  }
  const s = target / Math.min(cw, ch);
  const c = document.createElement('canvas');
  c.width = Math.round(cw * s);
  c.height = Math.round(ch * s);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(canvas, 0, 0, c.width, c.height);
  return c;
}

// Pillow widens the bilinear filter when reducing an image. Canvas implementations
// choose their own filter, which can flip close skin-colour predictions.
function bilinearCrop(image, w, h, size) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, w, h);
  const input = ctx.getImageData(0, 0, w, h).data;
  const scale = size / Math.min(w, h);
  const kernels = (length) => {
    const resized = Math.floor(length * scale + 1e-8);
    const margin = resized - size;
    const offset = Math.floor(margin / 2) + (margin % 4 === 3 ? 1 : 0);
    const step = length / resized;
    const radius = Math.max(1, step);
    return Array.from({ length: size }, (_, i) => {
      const center = (i + offset + 0.5) * step;
      const start = Math.max(0, Math.floor(center - radius + 0.5));
      const end = Math.min(length, Math.floor(center + radius + 0.5));
      const weights = Array.from({ length: end - start }, (_, j) =>
        Math.max(0, 1 - Math.abs(start + j + 0.5 - center) / radius));
      const total = weights.reduce((sum, weight) => sum + weight, 0);
      return { start, weights: weights.map((weight) => weight / total) };
    });
  };
  const xs = kernels(w);
  const ys = kernels(h);
  const firstRow = ys[0].start;
  const last = ys[size - 1];
  const rows = last.start + last.weights.length - firstRow;
  const intermediate = new Uint8Array(rows * size * 3);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < size; x++) {
      const { start, weights } = xs[x];
      const from = ((y + firstRow) * w + start) * 4;
      const to = (y * size + x) * 3;
      for (let c = 0; c < 3; c++) {
        let value = 0;
        for (let j = 0; j < weights.length; j++) value += input[from + j * 4 + c] * weights[j];
        intermediate[to + c] = Math.round(value);
      }
    }
  }
  const output = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const { start, weights } = ys[y];
    for (let x = 0; x < size; x++) {
      const from = ((start - firstRow) * size + x) * 3;
      const to = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        let value = 0;
        for (let j = 0; j < weights.length; j++) value += intermediate[from + j * size * 3 + c] * weights[j];
        output[to + c] = Math.round(value);
      }
    }
  }
  return output;
}

function toTensor(image, size, mean, std, matchPillow) {
  const w = image.naturalWidth || image.videoWidth || image.width;
  const h = image.naturalHeight || image.videoHeight || image.height;
  let px;
  if (matchPillow) {
    px = bilinearCrop(image, w, h, size);
  } else {
    const resized = resizeShortSide(image, w, h, size);
    const x0 = Math.floor((resized.width - size) / 2);
    const y0 = Math.floor((resized.height - size) / 2);
    px = resized.getContext('2d').getImageData(x0, y0, size, size).data;
  }
  const n = size * size;
  const data = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) {
    data[i] = (px[i * 4] / 255 - mean[0]) / std[0];
    data[n + i] = (px[i * 4 + 1] / 255 - mean[1]) / std[1];
    data[2 * n + i] = (px[i * 4 + 2] / 255 - mean[2]) / std[2];
  }
  return new ort.Tensor('float32', data, [1, 3, size, size]);
}

/**
 * Returns { preds, cam }: predictions sorted by probability ([{label, prob}, ...]) and the
 * Grad-CAM map for the top prediction ({data, h, w}, or null for models without one).
 */
export async function classify(task, image) {
  const { session, labels, metrics } = await loadModel(task);
  const input = toTensor(image, metrics.input_size, metrics.mean, metrics.std, task === 'ripeness');
  const out = await session.run({ [session.inputNames[0]]: input });
  const probs = out[session.outputNames[0]].data;
  const preds = labels.map((label, i) => ({ label, prob: probs[i] })).sort((a, b) => b.prob - a.prob);
  const c = out.cam;
  return { preds, cam: c ? { data: c.data, h: c.dims[1], w: c.dims[2] } : null };
}

/**
 * Draws the heatmap over the square the model saw (the centre crop) and returns a JPEG
 * data URL, or null if the map is empty. Same colours as training/heatmap.py: yellow -> red,
 * strong areas opaque, weak areas show the photo.
 */
export function heatmapImage(image, cam, size = 320) {
  if (!cam) return null;
  let max = 0;
  for (const v of cam.data) max = Math.max(max, v);
  if (!(max > 0)) return null;

  const w = image.naturalWidth || image.videoWidth || image.width;
  const h = image.naturalHeight || image.videoHeight || image.height;
  const s = Math.min(w, h);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, (w - s) / 2, (h - s) / 2, s, s, 0, 0, size, size);
  const img = ctx.getImageData(0, 0, size, size);
  const px = img.data;

  // Bilinear upsampling of the small map (pixel centres aligned, like PIL's resize).
  const at = (y, x) => cam.data[y * cam.w + x] / max;
  const axis = (i, n) => {
    const f = Math.min(Math.max((i + 0.5) * (n / size) - 0.5, 0), n - 1);
    const i0 = Math.floor(f);
    return [i0, Math.min(i0 + 1, n - 1), f - i0];
  };
  const cols = Array.from({ length: size }, (_, x) => axis(x, cam.w));
  for (let y = 0; y < size; y++) {
    const [y0, y1, ty] = axis(y, cam.h);
    for (let x = 0; x < size; x++) {
      const [x0, x1, tx] = cols[x];
      const v = (at(y0, x0) * (1 - tx) + at(y0, x1) * tx) * (1 - ty) + (at(y1, x0) * (1 - tx) + at(y1, x1) * tx) * ty;
      const a = 0.78 * v ** 0.9;
      const i = (y * size + x) * 4;
      px[i] = px[i] * (1 - a) + 255 * a;
      px[i + 1] = px[i + 1] * (1 - a) + 212 * (1 - v) * a;
      px[i + 2] = px[i + 2] * (1 - a);
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.85);
}
