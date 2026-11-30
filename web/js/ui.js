// Reusable interface building blocks. Each returns an HTML string; all styling lives in
// css/app.css (design tokens at the top of that file). Text passed in is escaped here.
// Fixed text goes through t() (i18n.js); callers pass text that is already translated.

import { LANG, t } from './i18n.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const pct = (p) => `${(p * 100).toFixed(p >= 0.995 || p < 0.005 ? 0 : 1)}%`;
export const icon = (id, cls = '') => `<svg class="ico ${cls}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

export const fmtDate = (t) => {
  const d = new Date(t);
  const loc = [LANG.locale, 'en-PH'];
  return `${d.toLocaleDateString(loc, { month: 'short', day: 'numeric', year: 'numeric' })} • ${d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' })}`;
};

/** Icon shown next to each result status (status is always also written out in text). */
export const STATUS_ICON = { healthy: 'check', warn: 'warn', disease: 'virus', pest: 'bug', unsure: 'question' };

/** Frosted cream-white panel. */
export const glassCard = (inner, cls = '', attrs = '') => `<section class="card ${cls}" ${attrs}>${inner}</section>`;

/** Card heading with an optional tinted icon. tone: ok | bad | warn | mango */
export const cardTitle = (text, ic, tone = '') =>
  `<h2 class="card-title">${ic ? `<span class="title-ico ${tone}">${icon(ic)}</span>` : ''}${esc(text)}</h2>`;

export const statusBadge = (status, text, solid = false) =>
  `<span class="badge ${status}${solid ? ' solid' : ''}">${esc(text)}</span>`;

export const scanActionCard = ({ href, art, label, cls }) => `
  <a class="scan-card ${cls}" href="${href}">
    <img src="${art}" alt="" width="40" height="40"><b>${esc(label)}</b>${icon('chevron', 'chev')}
  </a>`;

export const statCard = ({ value, label, ic, tone = '' }) => `
  <div class="stat ${tone}"><span class="stat-label">${icon(ic)}${esc(label)}</span><b>${value}</b></div>`;

export const monitoringSummary = ({ total, healthy, issues }) => glassCard(`
  ${cardTitle(t('Monitoring summary'))}
  <div class="stats">
    ${statCard({ value: total, label: t('Total scans'), ic: 'doc' })}
    ${statCard({ value: healthy, label: t('Healthy'), ic: 'leaf', tone: 'ok' })}
    ${statCard({ value: issues, label: t('With issues'), ic: 'warn', tone: 'bad' })}
  </div>`, 'summary');

/** One row of a scan list: thumbnail, scan type, date, result badge. */
export const recentScanItem = ({ id, thumb, type, time, status, result, low = false, lowText = '' }) => `
  <li data-search="${esc(`${type} ${result}`.toLowerCase())}"><a href="#result/${id}">
    <img src="${thumb}" alt="" width="44" height="44" loading="lazy">
    <span class="grow"><b>${esc(type)}</b><small>${esc(fmtDate(time))}</small></span>
    <span class="badge ${status}${low ? ' low' : ''}">${esc(result)}${low ? `<span class="sr-only"> (${esc(lowText)})</span><i class="low-mark" aria-hidden="true">?</i>` : ''}</span>
  </a></li>`;

export const confidenceBar = (p) => `
  <div class="confidence">
    <div class="confidence-row"><span>${t('Confidence')}</span><b>${pct(p)}</b></div>
    <div class="meter" aria-hidden="true"><i style="--w:${(p * 100).toFixed(1)}%"></i></div>
  </div>`;

/**
 * Main result panel: coloured stripe, photo thumbnail (tap to enlarge), status icon + badge,
 * confidence chip, result name, an optional line under it, confidence bar.
 */
export const detectionResultCard = ({ status, statusText, chip = '', title, prob, photo = '', photoAlt = '', sub = '', note = '' }) => `
  <section class="result-head ${status}${photo ? ' has-photo' : ''}" aria-labelledby="result-title">
    ${photo ? `<button type="button" class="thumb-btn" data-zoom aria-expanded="false" aria-label="${esc(t('Enlarge photo'))}">
      <img src="${photo}" alt="${esc(photoAlt)}"></button>` : ''}
    <div class="result-main">
      <div class="result-status">
        <span class="status-ico ${status}">${icon(STATUS_ICON[status] || 'info')}</span>
        ${statusBadge(status, statusText, true)}${chip}
      </div>
      <h1 id="result-title">${esc(title)}</h1>
      ${sub}
    </div>
    <div class="result-foot">${confidenceBar(prob)}${note}</div>
  </section>`;

/** Card that opens on tap. `peek` is a short value shown on the closed card. */
export const foldCard = ({ title, ic, tone, peek = '', inner, cls = '', open = false }) => `
  <details class="card fold ${cls}"${open ? ' open' : ''}>
    <summary>${cardTitle(title, ic, tone)}${peek ? `<span class="fold-peek">${peek}</span>` : ''}${icon('chevron', 'fold-chev')}</summary>
    <div class="fold-body">${inner}</div>
  </details>`;

/** Bulleted (or numbered) list card, e.g. Symptoms or Recommended actions. */
export const listCard = ({ title, ic, tone, items, ordered = false, footer = '' }) => {
  const tag = ordered ? 'ol' : 'ul';
  return glassCard(`${cardTitle(title, ic, tone)}
    <${tag} class="pretty-list">${items.map((s) => `<li>${esc(s)}</li>`).join('')}</${tag}>${footer}`);
};


/** Two-option pill switch (Leaf / Fruit, or list filters). options: [{href, label, ic, selected}] */
export const segmented = (options, label, cls = '') => `
  <nav class="segmented ${cls}" aria-label="${esc(label)}">
    ${options.map((o) => `<a href="${o.href}" ${o.selected ? 'aria-current="page"' : ''}>${o.ic ? icon(o.ic) : ''}<span>${esc(o.label)}</span></a>`).join('')}
  </nav>`;

export const scannerModeToggle = (mode) => segmented([
  { href: '#scan/leaf', label: t('Leaf'), ic: 'leaf', selected: mode === 'leaf' },
  { href: '#scan/fruit', label: t('Fruit'), ic: 'mango', selected: mode === 'fruit' },
], t('Scan mode'), 'mode-toggle');

/** Camera preview with corner brackets and an instruction pill. */
export const cameraViewfinder = (mode, live) => `
  <div class="viewfinder ${live ? '' : 'nocam'}" id="viewfinder">
    ${live ? `<video id="video" playsinline muted aria-label="${esc(t('Live camera preview'))}"></video>` : ''}
    <div class="guide" aria-hidden="true"><i class="c tl"></i><i class="c tr"></i><i class="c bl"></i><i class="c br"></i></div>
    <div class="nocam-msg" id="nocamMsg" ${live ? 'hidden' : ''}>${icon('camera')}<p id="nocamText">${live ? '' : t('Tap the white button to open your camera, or pick a photo from the Gallery.')}</p></div>
    <p class="guide-pill">${mode === 'leaf' ? t('Place the leaf inside the frame, on plain paper') : t('Place the mango inside the frame, on plain paper')}</p>
    <div class="busy" id="busy" hidden><div class="spinner" aria-hidden="true"></div><p id="busyText" role="status" aria-live="assertive">${t('Loading AI model…')}</p></div>
  </div>`;

/** Gallery, shutter. Without a live camera the shutter opens the phone's camera app instead. */
export const cameraControls = (live) => `
  <div class="scan-actions">
    <label class="btn glass-dark gallery">${icon('image')}<span>${t('Gallery')}</span>
      <input type="file" accept="image/*" id="pick" class="file-input" aria-label="${esc(t('Choose a photo from the gallery'))}"></label>
    ${live
      ? `<button class="shutter" id="shutter" type="button" aria-label="${esc(t('Take photo'))}"></button>`
      : `<label class="shutter"><input type="file" accept="image/*" capture="environment" id="snap" class="file-input" aria-label="${esc(t('Take photo with the camera'))}"></label>`}
    <span class="spacer"></span>
  </div>`;

/** Shown over the viewfinder when the photo does not look like what the scan mode expects. */
export const gateNotice = ({ title, text, buttons }) => `
  <div class="gate-notice" id="gateNotice" role="alertdialog" aria-labelledby="gateTitle" aria-describedby="gateText">
    ${icon('question')}
    <h2 id="gateTitle">${esc(title)}</h2>
    <p id="gateText">${esc(text)}</p>
    <div class="gate-actions">${buttons.map((b) => `<button type="button" class="btn ${b.primary ? 'primary' : 'glass-dark'}" data-gate="${b.id}">${esc(b.label)}</button>`).join('')}</div>
  </div>`;

export const emptyState = ({ ic, text, action = '' }) =>
  `<div class="empty card">${icon(ic)}<p>${esc(text)}</p>${action}</div>`;

export const errorState = (msg) =>
  `<div class="empty card error" role="alert">${icon('warn')}<p>${t('Something went wrong: {msg}', { msg: esc(msg) })}</p><a class="btn primary" href="#home">${t('Go home')}</a></div>`;

export const loadingState = (text = t('Loading…')) =>
  `<div class="empty loading" role="status"><div class="spinner" aria-hidden="true"></div><p>${esc(text)}</p></div>`;
