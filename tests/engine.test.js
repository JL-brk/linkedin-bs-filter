import assert from 'node:assert/strict';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import { DEFAULT_SETTINGS } from '../src/config/defaults.js';
import { decide } from '../src/content/engine.js';
import { extractPostFeatures } from '../src/content/extractor.js';
import { findPostRoots } from '../src/content/feed-root.js';

function withDom(html, callback) {
  const dom = new JSDOM(`<!doctype html><main>${html}</main>`, { url: 'https://www.linkedin.com/feed/' });
  global.document = dom.window.document;
  global.HTMLElement = dom.window.HTMLElement;
  global.Element = dom.window.Element;
  global.location = dom.window.location;
  try {
    return callback(dom.window.document);
  } finally {
    delete global.document;
    delete global.HTMLElement;
    delete global.Element;
    delete global.location;
  }
}

function decisionFor(html, settings = DEFAULT_SETTINGS) {
  return withDom(html, (doc) => {
    const root = doc.querySelector('article, [role="listitem"], div');
    const features = extractPostFeatures(root);
    return decide(features, settings);
  });
}

test('high-confidence promoted header is silently hidden', () => {
  const decision = decisionFor(`
    <article data-urn="urn:li:activity:1">
      <div data-view-name="feed-actor">
        <a href="https://www.linkedin.com/company/acme/posts/">Acme</a>
        <span>8,400 followers</span>
        <span>Promoted</span>
        <button data-view-name="feed-control-menu" aria-label="More options for post">More</button>
      </div>
      <p data-view-name="feed-commentary">A useful offer for operators.</p>
      <a data-view-name="feed-call-to-action" href="https://example.com">Learn more</a>
    </article>
  `);
  assert.equal(decision.action, 'hide');
  assert.equal(decision.mode, 'silent');
});

test('body text mentioning promoted to a role is not treated as an ad', () => {
  const decision = decisionFor(`
    <article data-urn="urn:li:activity:2">
      <div data-view-name="feed-actor">
        <a href="https://www.linkedin.com/in/person/">Person</a>
        <span>1st</span>
        <button data-view-name="feed-control-menu" aria-label="More options for post">More</button>
      </div>
      <p data-view-name="feed-commentary">I was promoted to head of product after leading a difficult migration.</p>
    </article>
  `);
  assert.equal(decision.action, 'keep');
});

test('indirect liked activity collapses instead of silent hiding', () => {
  const decision = decisionFor(`
    <article data-urn="urn:li:activity:3">
      <div data-view-name="feed-header">Feed post Alex liked this Morgan • 2nd</div>
      <div data-view-name="feed-actor"><a href="https://www.linkedin.com/in/morgan/">Morgan</a></div>
      <p data-view-name="feed-commentary">A generic network update.</p>
    </article>
  `);
  assert.equal(decision.action, 'collapse');
  assert.equal(decision.mode, 'compact');
});

test('recommended for you is categorized as recommendation, not ad', () => {
  const decision = decisionFor(`
    <article data-urn="urn:li:activity:33">
      <div data-view-name="feed-header">Feed post Recommended for you</div>
      <div data-view-name="feed-actor">
        <a href="https://www.linkedin.com/in/speaker/">Speaker</a>
        <button data-view-name="feed-control-menu" aria-label="More options for post">More</button>
      </div>
      <p data-view-name="feed-commentary">A normal post surfaced by recommendation.</p>
    </article>
  `);
  assert.equal(decision.action, 'collapse');
  assert.ok(!decision.labels.some((item) => item.id === 'ad'));
  assert.ok(decision.labels.some((item) => item.id === 'recommended'));
});

test('lead magnet and engagement bait are scored and collapsed', () => {
  const decision = decisionFor(`
    <article data-urn="urn:li:activity:4">
      <div data-view-name="feed-actor"><a href="https://www.linkedin.com/in/growth/">Growth Person</a></div>
      <p data-view-name="feed-commentary">Comment GUIDE and I will send you my checklist. Agree?</p>
    </article>
  `);
  assert.equal(decision.action, 'collapse');
  assert.ok(decision.score >= 4);
});

test('professional evidence protects borderline AI content', () => {
  const decision = decisionFor(`
    <article data-urn="urn:li:activity:5">
      <div data-view-name="feed-actor"><a href="https://www.linkedin.com/in/researcher/">Researcher</a></div>
      <p data-view-name="feed-commentary">A measured benchmark of AI tools with research methodology, results, and examples.</p>
    </article>
  `);
  assert.equal(decision.action, 'keep');
});

test('post root discovery finds top-level feed posts only', () => {
  withDom(`
    <section class="scaffold-finite-scroll__content">
      <article data-urn="urn:li:activity:6">
        <div data-view-name="feed-actor"><a href="https://www.linkedin.com/in/a/">A</a></div>
        <p data-view-name="feed-commentary">Post body with enough content to be a real feed update.</p>
        <button aria-label="Like">Like</button><button aria-label="Comment">Comment</button>
      </article>
    </section>
  `, (doc) => {
    assert.equal(findPostRoots(doc.querySelector('main')).length, 1);
  });
});
