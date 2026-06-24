import { ACTION_CONTROL_SELECTOR, FEED_ROOT_SELECTORS, POST_ROOT_SELECTORS } from '../config/defaults.js';

const POST_ROOT_SELECTOR = POST_ROOT_SELECTORS.join(', ');
const ACTOR_LINK_SELECTOR = 'a[href*="/in/"], a[href*="/company/"], a[href*="/school/"], a[href*="/groups/"]';
const CONTENT_MARKER_SELECTOR = [
  '[data-view-name="feed-commentary"]',
  '[data-testid="expandable-text-box"]',
  'a[href*="/feed/update/"]',
  'img',
  'video',
  'iframe'
].join(', ');

function safeQueryAll(root, selector) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch {
    return [];
  }
}

function inlineText(node) {
  return (node?.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function isGlobalContainer(node) {
  return node.matches?.('html, body, main, [role="main"], #root, .application-outlet, .scaffold-layout, .scaffold-layout__main');
}

function hasStrongIdentity(node) {
  return Boolean(
    node.matches?.('[data-view-name="feed-full-update"], article[data-urn], article[data-id], [data-view-tracking-scope*="UPDATE_SERVED"]') ||
      node.hasAttribute?.('data-urn') ||
      node.hasAttribute?.('data-id') ||
      node.hasAttribute?.('data-activity-urn') ||
      node.hasAttribute?.('data-update-id') ||
      node.querySelector?.('[data-view-name="feed-full-update"]')
  );
}

function hasFeedPostLeadSignature(node) {
  const lead = inlineText(node).slice(0, 260);
  const compact = lead.replace(/\s+/g, '');
  return lead.startsWith('feed post') || compact.startsWith('feedpost');
}

function hasActionCluster(node) {
  const controls = safeQueryAll(node, ACTION_CONTROL_SELECTOR).slice(0, 48);
  if (controls.length >= 2) return true;
  const text = controls.map(inlineText).join(' ');
  return /\b(like|comment|repost|send|share|follow|interessant|reageren|delen)\b/.test(text);
}

function hasContentMarker(node) {
  return Boolean(node.querySelector?.(CONTENT_MARKER_SELECTOR)) || inlineText(node).length >= 180;
}

function hasActor(node) {
  return Boolean(node.querySelector?.(ACTOR_LINK_SELECTOR));
}

export function resolveFeedRoot(doc = document) {
  for (const selector of FEED_ROOT_SELECTORS) {
    const candidate = doc.querySelector(selector);
    if (candidate) return candidate;
  }
  return doc.body ?? doc.documentElement;
}

export function isLikelyPostRoot(node) {
  if (!(node instanceof HTMLElement)) return false;
  if (isGlobalContainer(node)) return false;
  if (node.closest?.('[data-lfc-ui="1"]')) return false;

  if (hasStrongIdentity(node) && hasContentMarker(node)) return true;
  if (node.matches?.('[role="listitem"], li, article') && hasFeedPostLeadSignature(node) && hasActor(node) && (hasActionCluster(node) || hasContentMarker(node))) {
    return true;
  }
  if (node.matches?.('div.feed-shared-update-v2, div.occludable-update') && (hasActor(node) || hasContentMarker(node))) {
    return true;
  }

  return false;
}

export function findNearestPostRoot(node) {
  if (!(node instanceof Element)) return null;
  const closest = node.closest(POST_ROOT_SELECTOR);
  if (closest && isLikelyPostRoot(closest)) return closest;

  let current = node.parentElement;
  while (current && current !== document.body) {
    if (isLikelyPostRoot(current)) return current;
    current = current.parentElement;
  }
  return null;
}

export function findPostRoots(root = resolveFeedRoot()) {
  const candidates = new Set();
  if (root instanceof HTMLElement && isLikelyPostRoot(root)) candidates.add(root);
  for (const candidate of safeQueryAll(root, POST_ROOT_SELECTOR)) {
    if (isLikelyPostRoot(candidate)) candidates.add(candidate);
  }

  return [...candidates].filter((candidate, _index, all) => {
    return !all.some((other) => other !== candidate && other.contains(candidate) && isLikelyPostRoot(other));
  });
}

export function selectorDiagnostics(root = resolveFeedRoot()) {
  return {
    feedFullUpdate: safeQueryAll(root, '[data-view-name="feed-full-update"]').length,
    listItem: safeQueryAll(root, '[role="listitem"]').length,
    article: safeQueryAll(root, 'article').length,
    activityUrn: safeQueryAll(root, '[data-urn*="urn:li:activity"], [data-id*="urn:li:activity"]').length,
    tracking: safeQueryAll(root, '[data-view-tracking-scope*="UPDATE_SERVED"], [data-view-tracking-scope*="SPONSORED_UPDATE_SERVED"]').length,
    actionControls: safeQueryAll(root, ACTION_CONTROL_SELECTOR).length
  };
}
