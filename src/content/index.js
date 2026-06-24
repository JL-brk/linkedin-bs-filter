import { VERSION } from '../config/defaults.js';
import { createLogger } from '../shared/logger.js';
import { getSettings, onSettingsChanged, saveStats } from '../shared/storage.js';
import { decide } from './engine.js';
import { extractPostFeatures } from './extractor.js';
import { findPostRoots, resolveFeedRoot, selectorDiagnostics } from './feed-root.js';
import { FeedObserver } from './observer.js';
import { applyRendering, clearAllManagedPosts } from './render.js';

let settings = await getSettings();
let logger = createLogger(() => settings.debug);
let processed = new WeakMap();
let scanId = 0;
let observer = null;
let scanTimer = null;
let lastPath = location.pathname;

function fingerprint(post) {
  return [
    (post.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 240),
    post.getBoundingClientRect?.().height || 0,
    settings.enabled,
    settings.strictness,
    settings.renderMode
  ].join('|');
}

async function processPosts(posts, reason = 'scan') {
  let hidden = 0;
  let collapsed = 0;
  let scanned = 0;

  for (const post of posts) {
    const fp = fingerprint(post);
    if (processed.get(post) === fp) continue;
    processed.set(post, fp);
    scanned += 1;

    const features = extractPostFeatures(post);
    const decision = decide(features, settings);
    const result = applyRendering(post, decision, settings);
    if (result === 'hidden') hidden += 1;
    if (result === 'collapsed') collapsed += 1;

    if (settings.debug) {
      post.dataset.lfcDecision = decision.action;
      post.dataset.lfcScore = String(Math.round(decision.score * 10) / 10);
      post.dataset.lfcLabels = decision.labels.map((item) => item.id).join(',');
    }
  }

  const stats = {
    scanned,
    hidden,
    collapsed,
    lastRunAt: Date.now(),
    selectorHits: selectorDiagnostics(resolveFeedRoot())
  };
  await saveStats(stats);
  logger.debug('processed posts', { reason, scanId, ...stats });
}

function scheduleScan(delay = 120, reason = 'scheduled') {
  if (scanTimer) clearTimeout(scanTimer);
  scanTimer = setTimeout(() => {
    scanTimer = null;
    scanId += 1;
    processPosts(findPostRoots(resolveFeedRoot()), reason);
  }, delay);
}

function start() {
  observer?.stop();
  observer = new FeedObserver({
    getRoot: () => resolveFeedRoot(),
    onPosts: (roots) => processPosts(roots, 'mutation')
  });
  observer.start();
  scheduleScan(0, 'initial');
  setTimeout(() => scheduleScan(0, 'initial-followup'), 1400);
}

function stop() {
  observer?.stop();
  clearAllManagedPosts();
}

onSettingsChanged((next) => {
  settings = next;
  logger = createLogger(() => settings.debug);
  processed = new WeakMap();
  if (!settings.enabled) stop();
  else start();
});

chrome.runtime?.onMessage?.addListener((message, _sender, sendResponse) => {
  if (message?.type === 'LFC_FORCE_SCAN') {
    processed = new WeakMap();
    scheduleScan(0, 'manual');
    sendResponse({ ok: true });
    return true;
  }
  if (message?.type === 'LFC_GET_STATUS') {
    sendResponse({ ok: true, version: VERSION, settings });
    return true;
  }
  return false;
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && settings.enabled) scheduleScan(300, 'visibility');
});

setInterval(() => {
  if (location.pathname === lastPath) return;
  lastPath = location.pathname;
  processed = new WeakMap();
  if (settings.enabled) start();
}, 1200);

if (settings.enabled) start();
