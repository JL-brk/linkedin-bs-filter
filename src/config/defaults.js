export const VERSION = '0.1.0';

export const STORAGE_KEYS = {
  settings: 'lfc:settings:v1',
  stats: 'lfc:stats:v1'
};

export const DEFAULT_SETTINGS = Object.freeze({
  enabled: true,
  strictness: 'balanced',
  debug: false,
  hideAds: true,
  hideSuggested: true,
  hideIndirectActivity: true,
  hideEngagementBait: true,
  hideLeadGeneration: true,
  hideMotivational: true,
  hideAiSlop: true,
  hideSelfPromotion: true,
  protectProfessionalContent: true,
  renderMode: 'compact'
});

export const STRICTNESS = Object.freeze({
  relaxed: { hide: 8.5, collapse: 5.5, modifier: 0.8 },
  balanced: { hide: 6.5, collapse: 4, modifier: 1 },
  strict: { hide: 4.8, collapse: 3, modifier: 1.25 }
});

export const FEED_ROOT_SELECTORS = Object.freeze([
  'main [data-testid="mainFeed"]',
  '[data-testid="mainFeed"]',
  'main .scaffold-finite-scroll__content',
  'main [data-finite-scroll-hotkey-context]',
  'main [data-view-name="feed"]',
  'main[role="main"]',
  'main'
]);

export const POST_ROOT_SELECTORS = Object.freeze([
  '[data-view-name="feed-full-update"]',
  '[role="listitem"]',
  'article[data-urn^="urn:li:activity:"]',
  'article[data-id^="urn:li:activity:"]',
  'article[data-activity-urn^="urn:li:activity:"]',
  'article[data-update-id]',
  'article:has(a[href*="/feed/update/"])',
  'div.feed-shared-update-v2',
  'div.occludable-update',
  'div[data-urn^="urn:li:activity:"]',
  'div[data-id^="urn:li:activity:"]',
  'div[data-view-tracking-scope*="FEED_UPDATE_SERVED"]',
  'div[data-view-tracking-scope*="SPONSORED_UPDATE_SERVED"]',
  'article',
  '[role="article"]',
  'li'
]);

export const HEADER_SELECTORS = Object.freeze([
  '[data-view-name="feed-header"]',
  '[data-view-name="feed-header-text"]',
  '[data-view-name*="feed-actor"]',
  '[data-view-name*="actor"]',
  '.update-components-actor',
  '.feed-shared-actor'
]);

export const COMMENTARY_SELECTORS = Object.freeze([
  '[data-view-name="feed-commentary"]',
  '[data-view-name*="feed-commentary"]',
  '[data-testid="expandable-text-box"]',
  '.update-components-text',
  '.feed-shared-update-v2__description'
]);

export const ACTION_CONTROL_SELECTOR = [
  'button[aria-label*="Like" i]',
  'button[aria-label*="Comment" i]',
  'button[aria-label*="Repost" i]',
  'button[aria-label*="Send" i]',
  'button[aria-label*="Interessant" i]',
  'button[aria-label*="Reageren" i]',
  'button[aria-label*="Delen" i]',
  'button[aria-label*="Verzenden" i]',
  '[data-view-name="feed-control-menu"]',
  '[data-view-name*="feed-call-to-action"]'
].join(', ');

export const AD_LABELS = Object.freeze([
  'promoted',
  'promoted by',
  'sponsored',
  'advertisement',
  'gesponsord',
  'gepromoot',
  'advertentie',
  'sponsorise',
  'sponsorise par',
  'post sponsorise',
  'promu',
  'promu par',
  'anzeige',
  'gesponsert',
  'promocionado',
  'promovido',
  'post sponsorizzato',
  'promosso',
  'promosso da',
  'promowane',
  'treść promowana'
]);

export const CATEGORY_ACTIONS = Object.freeze({
  ad: 'silent-hide',
  suggested: 'collapse',
  recommended: 'collapse',
  indirect_activity: 'collapse',
  engagement_bait: 'score',
  lead_generation: 'score',
  motivational: 'score',
  ai_slop: 'score',
  self_promotion: 'score',
  professional: 'protect'
});
