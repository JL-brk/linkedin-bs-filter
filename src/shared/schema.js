import { DEFAULT_SETTINGS, STRICTNESS } from '../config/defaults.js';

export function normalizeSettings(raw = {}) {
  const next = { ...DEFAULT_SETTINGS, ...(raw || {}) };
  if (!Object.hasOwn(STRICTNESS, next.strictness)) next.strictness = DEFAULT_SETTINGS.strictness;
  if (!['compact', 'dim', 'silent'].includes(next.renderMode)) next.renderMode = DEFAULT_SETTINGS.renderMode;

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    if (typeof value === 'boolean') next[key] = Boolean(next[key]);
  }

  return next;
}

export function normalizeStats(raw = {}) {
  return {
    scanned: Number(raw.scanned) || 0,
    hidden: Number(raw.hidden) || 0,
    collapsed: Number(raw.collapsed) || 0,
    lastRunAt: Number(raw.lastRunAt) || 0,
    selectorHits: raw.selectorHits && typeof raw.selectorHits === 'object' ? raw.selectorHits : {}
  };
}
