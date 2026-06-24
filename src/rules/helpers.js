export function includesAny(text, patterns) {
  return patterns.some((pattern) => (pattern instanceof RegExp ? pattern.test(text) : text.includes(pattern)));
}

export function label(id, confidence, score = 0, reason = id) {
  return { id, confidence, score, reason };
}

export function hasAnySelector(root, selectors) {
  return selectors.some((selector) => {
    try {
      return root.matches?.(selector) || Boolean(root.querySelector(selector));
    } catch {
      return false;
    }
  });
}

export function normalizeComparable(value = '') {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
