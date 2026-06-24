import { includesAny, label } from './helpers.js';

const RULES = [
  {
    id: 'lead_generation',
    score: 4.6,
    patterns: [
      /\bcomment\b.{0,45}\b(send|template|guide|pdf|deck|checklist|link|prompt|playbook)\b/i,
      /\bi'?ll send you\b/i,
      /\bwant my\b.{0,35}\b(template|guide|checklist|prompt|deck|framework)\b/i,
      /\breply\b.{0,35}\b(send|guide|template|prompt|audit)\b/i,
      /\bdm me\b/i
    ]
  },
  {
    id: 'engagement_bait',
    score: 3.4,
    patterns: [
      /\bagree\?\b/i,
      /\bthoughts\?\b/i,
      /\bcomment below\b/i,
      /\bwhat do you think\b/i,
      /\brepost if\b/i,
      /\btag someone\b/i,
      /\bdrop a\b/i,
      /\bshare this with\b/i
    ]
  },
  {
    id: 'motivational',
    score: 3.8,
    patterns: [
      /\bquote of the day\b/i,
      /\bdaily quote\b/i,
      /\bread that again\b/i,
      /\blet that sink in\b/i,
      /\bhard truth\b/i,
      /\bunpopular opinion\b/i,
      /\bsuccess is\b/i,
      /\bleadership is\b/i,
      /\bdiscipline is\b/i,
      /\bmindset\b/i,
      /\bgrind\b/i,
      /\bhustle\b/i,
      /\bstop scrolling\b/i
    ]
  },
  {
    id: 'ai_slop',
    score: 3.6,
    patterns: [
      /\bai will replace\b/i,
      /\b10x your productivity\b/i,
      /\bchatgpt prompt\b/i,
      /\btop \d+ ai tools\b/i,
      /\bai tools you need\b/i,
      /\bcopy.?paste prompt\b/i,
      /\bprompt pack\b/i,
      /\bmaster ai\b/i,
      /\bsave \d+ hours\b/i,
      /\bai is changing everything\b/i
    ]
  },
  {
    id: 'self_promotion',
    score: 3.1,
    patterns: [
      /\bbook a demo\b/i,
      /\bschedule a call\b/i,
      /\bwork with me\b/i,
      /\bmy agency\b/i,
      /\bour solution\b/i,
      /\bscale your\b/i,
      /\bgrow your business\b/i,
      /\bvisit my website\b/i,
      /\bfree trial\b/i
    ]
  }
];

function hasProfessionalEvidence(text) {
  return /\b(case study|benchmark|research|measured|results|example|walkthrough|technical|architecture|open source|release notes)\b/i.test(text);
}

export const noiseRules = RULES.map((rule) => ({
  id: `noise.${rule.id}`,
  category: rule.id,
  confidence: 'low',
  evaluate(features) {
    const text = `${features.bodyText} ${features.headerText}`;
    if (!includesAny(text, rule.patterns)) return null;
    const score = hasProfessionalEvidence(text) ? Math.max(1.2, rule.score - 1.8) : rule.score;
    return label(rule.id, 'low', score, rule.id.replaceAll('_', ' '));
  }
}));
