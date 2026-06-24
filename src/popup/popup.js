import { DEFAULT_SETTINGS, STORAGE_KEYS, VERSION } from '../config/defaults.js';
import { normalizeSettings, normalizeStats } from '../shared/schema.js';

const booleanKeys = Object.entries(DEFAULT_SETTINGS).filter(([, value]) => typeof value === 'boolean').map(([key]) => key);
const selectKeys = ['strictness', 'renderMode'];

async function activeTab() {
  const tabs = await chrome.tabs?.query?.({ active: true, currentWindow: true });
  return tabs?.[0] ?? null;
}

async function load() {
  const stored = await chrome.storage.local.get({
    [STORAGE_KEYS.settings]: DEFAULT_SETTINGS,
    [STORAGE_KEYS.stats]: {}
  });
  const settings = normalizeSettings(stored[STORAGE_KEYS.settings]);
  const stats = normalizeStats(stored[STORAGE_KEYS.stats]);

  for (const key of booleanKeys) {
    const input = document.getElementById(key);
    if (input) input.checked = settings[key];
  }
  for (const key of selectKeys) {
    const input = document.getElementById(key);
    if (input) input.value = settings[key];
  }

  document.getElementById('status').textContent = [
    `Version: ${VERSION}`,
    `Scanned: ${stats.scanned}`,
    `Hidden: ${stats.hidden}`,
    `Collapsed: ${stats.collapsed}`,
    `Last run: ${stats.lastRunAt ? new Date(stats.lastRunAt).toLocaleTimeString() : 'none'}`,
    `Selectors: ${JSON.stringify(stats.selectorHits)}`
  ].join('\n');
}

async function save() {
  const settings = { ...DEFAULT_SETTINGS };
  for (const key of booleanKeys) {
    const input = document.getElementById(key);
    if (input) settings[key] = input.checked;
  }
  for (const key of selectKeys) {
    const input = document.getElementById(key);
    if (input) settings[key] = input.value;
  }
  await chrome.storage.local.set({ [STORAGE_KEYS.settings]: normalizeSettings(settings) });
}

async function forceScan() {
  const tab = await activeTab();
  if (tab?.id) await chrome.tabs.sendMessage(tab.id, { type: 'LFC_FORCE_SCAN' }).catch(() => {});
  setTimeout(load, 250);
}

document.addEventListener('DOMContentLoaded', () => {
  load();
  for (const key of [...booleanKeys, ...selectKeys]) {
    document.getElementById(key)?.addEventListener('change', save);
  }
  document.getElementById('forceScan')?.addEventListener('click', forceScan);
});
