import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../config/defaults.js';
import { normalizeSettings, normalizeStats } from './schema.js';

const fallbackMemory = new Map();

function chromeStorage() {
  return globalThis.chrome?.storage?.local ?? null;
}

export async function getSettings() {
  const storage = chromeStorage();
  if (!storage) return normalizeSettings(fallbackMemory.get(STORAGE_KEYS.settings) || DEFAULT_SETTINGS);
  const result = await storage.get({ [STORAGE_KEYS.settings]: DEFAULT_SETTINGS });
  return normalizeSettings(result[STORAGE_KEYS.settings]);
}

export async function saveSettings(settings) {
  const normalized = normalizeSettings(settings);
  const storage = chromeStorage();
  if (!storage) {
    fallbackMemory.set(STORAGE_KEYS.settings, normalized);
    return normalized;
  }
  await storage.set({ [STORAGE_KEYS.settings]: normalized });
  return normalized;
}

export async function getStats() {
  const storage = chromeStorage();
  if (!storage) return normalizeStats(fallbackMemory.get(STORAGE_KEYS.stats));
  const result = await storage.get({ [STORAGE_KEYS.stats]: {} });
  return normalizeStats(result[STORAGE_KEYS.stats]);
}

export async function saveStats(stats) {
  const normalized = normalizeStats(stats);
  const storage = chromeStorage();
  if (!storage) {
    fallbackMemory.set(STORAGE_KEYS.stats, normalized);
    return normalized;
  }
  await storage.set({ [STORAGE_KEYS.stats]: normalized });
  return normalized;
}

export function onSettingsChanged(callback) {
  const listener = (changes, area) => {
    if (area !== 'local' || !changes[STORAGE_KEYS.settings]) return;
    callback(normalizeSettings(changes[STORAGE_KEYS.settings].newValue));
  };
  globalThis.chrome?.storage?.onChanged?.addListener(listener);
  return () => globalThis.chrome?.storage?.onChanged?.removeListener?.(listener);
}
