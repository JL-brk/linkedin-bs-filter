import { adRules } from './ads.js';
import { activityRules } from './activity.js';
import { noiseRules } from './noise.js';
import { protectionRules } from './protection.js';

export const RULES = Object.freeze([...adRules, ...activityRules, ...noiseRules, ...protectionRules]);
