import { ACTION_CONTROL_SELECTOR, COMMENTARY_SELECTORS, HEADER_SELECTORS } from '../config/defaults.js';

const ACTOR_LINK_SELECTOR = 'a[href*="/in/"], a[href*="/company/"], a[href*="/school/"], a[href*="/groups/"]';
const COMMENT_SUBTREE_SELECTOR = '[data-view-name^="comment-"], [data-view-name*="comment-"], [data-testid*="comment"]';

export function normalizeText(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

export function compactText(value = '') {
  return normalizeText(value).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function collectText(root, selectors, limit = 1200) {
  const seen = new Set();
  const out = [];
  for (const selector of selectors) {
    for (const node of root.querySelectorAll(selector)) {
      if (node.closest(COMMENT_SUBTREE_SELECTOR)) continue;
      const text = normalizeText(node.textContent || '');
      if (!text || seen.has(text)) continue;
      seen.add(text);
      out.push(text);
      if (out.join(' ').length >= limit) return out.join(' ').slice(0, limit);
    }
  }
  return out.join(' ').slice(0, limit);
}

function collectAttributeText(root) {
  const attrs = [];
  const selector = '[aria-label], [title], [data-control-name], [data-test-id], [data-view-name], [data-view-tracking-scope], [data-sponsored-update]';
  for (const node of root.querySelectorAll(selector)) {
    attrs.push(
      node.getAttribute('aria-label') || '',
      node.getAttribute('title') || '',
      node.getAttribute('data-control-name') || '',
      node.getAttribute('data-test-id') || '',
      node.getAttribute('data-view-name') || '',
      node.getAttribute('data-view-tracking-scope') || '',
      node.getAttribute('data-sponsored-update') || ''
    );
  }
  return normalizeText(attrs.join(' ')).slice(0, 4000);
}

function collectActorNames(root) {
  const names = new Map();
  for (const link of root.querySelectorAll(ACTOR_LINK_SELECTOR)) {
    if (link.closest(COMMENT_SUBTREE_SELECTOR)) continue;
    const text = normalizeText(link.textContent || '');
    if (text.length >= 2 && text.length <= 120) names.set(text.toLowerCase(), text);
    if (names.size >= 20) break;
  }
  return [...names.values()];
}

function detectProfileType(links) {
  if (links.some((href) => href.includes('/company/'))) return 'company';
  if (links.some((href) => href.includes('/school/'))) return 'school';
  if (links.some((href) => href.includes('/groups/'))) return 'group';
  if (links.some((href) => href.includes('/in/'))) return 'person';
  return null;
}

function detectConnectionLevel(text) {
  const lower = text.toLowerCase();
  if (/\b1st\b|\bfirst\b/.test(lower)) return 'first';
  if (/\b2nd\b|\bsecond\b/.test(lower)) return 'second';
  if (/\b3rd\+?\b|\bthird\b/.test(lower)) return 'third_plus';
  if (/\bfollowing\b|\bvolgend\b/.test(lower)) return 'following';
  return null;
}

function hasExternalLink(href) {
  try {
    const url = new URL(href, location.href);
    return url.hostname && !url.hostname.endsWith('linkedin.com');
  } catch {
    return false;
  }
}

export function extractPostFeatures(root) {
  const leadText = normalizeText(root.textContent || '').slice(0, 700);
  const headerText = collectText(root, HEADER_SELECTORS, 1000);
  const bodyText = collectText(root, COMMENTARY_SELECTORS, 2500) || normalizeText(root.textContent || '').slice(0, 2500);
  const metadataText = collectAttributeText(root);
  const controlText = collectText(root, [ACTION_CONTROL_SELECTOR], 800);
  const links = [...root.querySelectorAll('a[href]')].map((link) => link.href || link.getAttribute('href') || '');
  const actorNames = collectActorNames(root);
  const allText = normalizeText([leadText, headerText, bodyText, metadataText, controlText].join(' '));

  return {
    root,
    leadText,
    headerText,
    bodyText,
    metadataText,
    controlText,
    allText,
    lower: allText.toLowerCase(),
    compactLead: compactText(leadText),
    compactHeader: compactText(headerText),
    actorNames,
    links,
    profileType: detectProfileType(links),
    connectionLevel: detectConnectionLevel(`${leadText} ${headerText}`),
    hasVideo: Boolean(root.querySelector('video, [data-view-name*="video"], .update-components-video')),
    hasImage: Boolean(root.querySelector('img, picture, [data-view-name*="image"], .update-components-image')),
    hasDocument: Boolean(root.querySelector('[data-view-name*="document"], [data-test-id*="document"], iframe')),
    hasPoll: Boolean(root.querySelector('[data-view-name*="poll"], [data-test-id*="poll"], [role="progressbar"]')),
    hasExternalLink: links.some(hasExternalLink),
    sample: normalizeText(bodyText || leadText).slice(0, 280)
  };
}
