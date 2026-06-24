import { AD_LABELS } from '../config/defaults.js';
import { hasAnySelector, label, normalizeComparable } from './helpers.js';

const AD_STRUCTURAL_SELECTORS = [
  '[data-sponsored-update="true"]',
  '[data-test-ad-component]',
  '[data-ad-preview="true"]',
  '[data-test-id*="sponsored" i]',
  '[data-test-id*="promoted" i]',
  '[data-view-tracking-scope*="SPONSORED_UPDATE_SERVED"]',
  '[data-view-tracking-scope*="SPONSORED"]',
  '[data-view-tracking-scope*="PROMOTED"]',
  '[data-view-name*="sponsored" i]',
  '[data-view-name*="promoted" i]',
  '[aria-label*="Sponsored" i]',
  '[aria-label*="Promoted" i]',
  'a[href*="/ad/"]'
];

const HEADER_CONTROL_HINTS = [
  'feed-control-menu',
  'control menu for post',
  'more options for post',
  'feed-actor',
  'feed-header'
];

function hasAdLabelInHeader(features) {
  const header = normalizeComparable(`${features.headerText} ${features.metadataText}`);
  if (!header) return false;
  if (header.includes('promoted to')) return false;
  return AD_LABELS.some((raw) => {
    const token = normalizeComparable(raw);
    return token && (header.split(' ').includes(token) || header.includes(` ${token} `) || header.endsWith(` ${token}`));
  });
}

function hasHeaderControlContext(features) {
  const meta = normalizeComparable(`${features.metadataText} ${features.controlText}`);
  return HEADER_CONTROL_HINTS.some((hint) => meta.includes(hint));
}

function hasPromotedCompanyLeadFallback(features) {
  const lead = normalizeComparable(features.leadText.slice(0, 420));
  if (!lead.includes('promoted') && !lead.includes('gesponsord') && !lead.includes('gepromoot')) return false;
  const companyLike = features.profileType === 'company' || /\b\d[\d,. ]+\s+followers?\b/.test(lead) || /\bvolgers\b/.test(lead);
  const callToAction = /\b(learn more|apply|register|sign up|download|visit|meer informatie)\b/.test(normalizeComparable(features.allText.slice(0, 1200)));
  return companyLike || callToAction;
}

export const adRules = [
  {
    id: 'ad.structural',
    category: 'ad',
    confidence: 'high',
    evaluate(features) {
      if (hasAnySelector(features.root, AD_STRUCTURAL_SELECTORS)) return label('ad', 'high', 12, 'ad structural metadata');
      return null;
    }
  },
  {
    id: 'ad.header-label',
    category: 'ad',
    confidence: 'high',
    evaluate(features) {
      if (hasAdLabelInHeader(features) && hasHeaderControlContext(features)) return label('ad', 'high', 10, 'promoted header label');
      return null;
    }
  },
  {
    id: 'ad.company-lead-fallback',
    category: 'ad',
    confidence: 'medium',
    evaluate(features) {
      if (hasPromotedCompanyLeadFallback(features)) return label('ad', 'medium', 7, 'promoted lead marker');
      return null;
    }
  }
];
