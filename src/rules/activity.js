import { hasAnySelector, label } from './helpers.js';

function leadHas(features, tokens, maxOffset = 160) {
  return tokens.some((token) => {
    const index = features.compactLead.indexOf(token);
    return index >= 0 && index <= maxOffset;
  });
}

function headerHas(features, pattern) {
  return pattern.test(`${features.headerText} ${features.leadText}`.toLowerCase());
}

export const activityRules = [
  {
    id: 'suggested.structural',
    category: 'suggested',
    confidence: 'medium',
    evaluate(features) {
      if (
        leadHas(features, ['feedpostsuggested', 'suggestedforyou'], 80) ||
        /\bsuggested\b|\bsuggested for you\b/i.test(features.headerText) ||
        hasAnySelector(features.root, ['[data-test-id*="suggested" i]', '[data-view-name*="suggest" i]'])
      ) {
        return label('suggested', 'medium', 4.5, 'suggested feed insertion');
      }
      return null;
    }
  },
  {
    id: 'recommended.structural',
    category: 'recommended',
    confidence: 'medium',
    evaluate(features) {
      if (leadHas(features, ['feedpostrecommendedforyou', 'feedpostjobsrecommendedforyou'], 80) || /recommended for you|jobs recommended for you/i.test(features.headerText)) {
        return label('recommended', 'medium', 4.2, 'recommended feed insertion');
      }
      return null;
    }
  },
  {
    id: 'indirect-activity.reaction',
    category: 'indirect_activity',
    confidence: 'medium',
    evaluate(features) {
      if (
        leadHas(features, ['likedthis', 'likesthis', 'reactedtothis', 'findsthisinsightful', 'supportsthis', 'celebratesthis', 'commentedonthis', 'repostedthis', 'resharedthis'], 180) ||
        headerHas(features, /\b(like|likes|liked|reacted to|commented on|reposted|reshared|shared|finds this insightful|supports this|celebrates this)\b/)
      ) {
        return label('indirect_activity', 'medium', 3.8, 'indirect activity surfaced post');
      }
      return null;
    }
  },
  {
    id: 'unknown-network.distance',
    category: 'indirect_activity',
    confidence: 'low',
    evaluate(features) {
      if (features.connectionLevel === 'third_plus' && !features.headerText.toLowerCase().includes('following')) {
        return label('indirect_activity', 'low', 2.2, 'distant connection post');
      }
      return null;
    }
  }
];
