import { CATEGORY_ACTIONS, STRICTNESS } from '../config/defaults.js';
import { RULES } from '../rules/index.js';

function isDisabledCategory(labelId, settings) {
  const map = {
    ad: 'hideAds',
    suggested: 'hideSuggested',
    recommended: 'hideSuggested',
    indirect_activity: 'hideIndirectActivity',
    engagement_bait: 'hideEngagementBait',
    lead_generation: 'hideLeadGeneration',
    motivational: 'hideMotivational',
    ai_slop: 'hideAiSlop',
    self_promotion: 'hideSelfPromotion'
  };
  const key = map[labelId];
  return key ? !settings[key] : false;
}

export function classify(features) {
  const labels = [];
  for (const rule of RULES) {
    const result = rule.evaluate(features);
    if (result) labels.push({ ...result, ruleId: rule.id, category: rule.category });
  }
  return labels;
}

export function decide(features, settings) {
  if (!settings.enabled) {
    return { action: 'keep', confidence: 'high', labels: [], reasons: ['disabled'], score: 0 };
  }

  const labels = classify(features).filter((item) => !isDisabledCategory(item.id, settings));
  const ad = labels.find((item) => item.id === 'ad' && item.confidence === 'high');
  if (ad && settings.hideAds) {
    return { action: 'hide', mode: 'silent', confidence: 'high', labels, reasons: [ad.reason], score: ad.score };
  }

  const mediumAd = labels.find((item) => item.id === 'ad');
  const directCollapse = labels.find((item) => ['suggested', 'recommended', 'indirect_activity'].includes(item.id) && item.confidence === 'medium');
  const protection = settings.protectProfessionalContent ? labels.filter((item) => CATEGORY_ACTIONS[item.id] === 'protect').reduce((sum, item) => sum + Math.abs(item.score), 0) : 0;
  const semanticScore = labels
    .filter((item) => item.score > 0 && CATEGORY_ACTIONS[item.id] !== 'protect')
    .reduce((sum, item) => sum + item.score, 0);
  const total = Math.max(0, semanticScore - protection);
  const strictness = STRICTNESS[settings.strictness] || STRICTNESS.balanced;
  const adjusted = total * strictness.modifier;
  const topReasons = labels
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.reason);

  if (mediumAd && adjusted >= strictness.collapse) {
    return { action: 'collapse', mode: 'compact', confidence: 'medium', labels, reasons: [mediumAd.reason, ...topReasons].slice(0, 3), score: adjusted };
  }
  if (directCollapse && protection < 2.5) {
    return { action: 'collapse', mode: 'compact', confidence: 'medium', labels, reasons: [directCollapse.reason], score: adjusted };
  }
  if (adjusted >= strictness.hide) {
    return { action: 'collapse', mode: settings.renderMode === 'dim' ? 'dim' : 'compact', confidence: 'low', labels, reasons: topReasons, score: adjusted };
  }
  if (adjusted >= strictness.collapse) {
    return { action: 'collapse', mode: 'compact', confidence: 'low', labels, reasons: topReasons, score: adjusted };
  }

  return { action: 'keep', confidence: labels.length ? 'medium' : 'low', labels, reasons: [], score: adjusted };
}
