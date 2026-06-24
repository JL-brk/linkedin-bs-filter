import { label } from './helpers.js';

export const protectionRules = [
  {
    id: 'professional.case-study',
    category: 'professional',
    confidence: 'medium',
    evaluate(features) {
      if (/\b(case study|benchmark|research|measured|results|analysis|technical breakdown|architecture|open source|release notes)\b/i.test(features.bodyText)) {
        return label('professional', 'medium', -3.2, 'professional evidence');
      }
      return null;
    }
  },
  {
    id: 'professional.job',
    category: 'professional',
    confidence: 'medium',
    evaluate(features) {
      if (/\b(we'?re hiring|job opening|vacancy|full-time|part-time|apply|role)\b/i.test(features.bodyText) && !/\bcomment\b.{0,30}\bapply\b/i.test(features.bodyText)) {
        return label('professional', 'medium', -2.6, 'job or hiring content');
      }
      return null;
    }
  }
];
