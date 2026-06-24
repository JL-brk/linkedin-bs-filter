import { findNearestPostRoot, findPostRoots } from './feed-root.js';

export class FeedObserver {
  constructor({ getRoot, onPosts, debounceMs = 90 }) {
    this.getRoot = getRoot;
    this.onPosts = onPosts;
    this.debounceMs = debounceMs;
    this.observer = null;
    this.lifecycleObserver = null;
    this.currentRoot = null;
    this.queue = new Set();
    this.timer = null;
    this.active = false;
  }

  start() {
    if (this.active) {
      this.attachRoot();
      return;
    }
    this.active = true;
    this.observeRootLifecycle();
    this.attachRoot();
  }

  stop() {
    this.active = false;
    this.observer?.disconnect();
    this.lifecycleObserver?.disconnect();
    this.observer = null;
    this.lifecycleObserver = null;
    this.currentRoot = null;
    this.queue.clear();
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }

  observeRootLifecycle() {
    if (this.lifecycleObserver) return;
    const target = document.documentElement ?? document.body;
    this.lifecycleObserver = new MutationObserver(() => {
      if (!this.active) return;
      if (this.currentRoot && !this.currentRoot.isConnected) {
        this.observer?.disconnect();
        this.observer = null;
        this.currentRoot = null;
      }
      this.attachRoot();
    });
    this.lifecycleObserver.observe(target, { childList: true, subtree: true });
  }

  attachRoot() {
    const root = this.getRoot();
    if (!root || this.currentRoot === root) return;
    this.observer?.disconnect();
    this.currentRoot = root;
    this.observer = new MutationObserver((records) => this.handle(records));
    this.observer.observe(root, { childList: true, subtree: true, attributes: false, characterData: false });
    this.enqueue(findPostRoots(root));
  }

  handle(records) {
    const nodes = [];
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof HTMLElement) nodes.push(node);
      }
    }
    if (nodes.length) this.enqueue(nodes);
  }

  enqueue(nodes) {
    for (const node of nodes) {
      const nearest = findNearestPostRoot(node);
      if (nearest) this.queue.add(nearest);
      for (const root of findPostRoots(node)) this.queue.add(root);
    }
    if (this.timer === null) this.timer = setTimeout(() => this.flush(), this.debounceMs);
  }

  flush() {
    this.timer = null;
    const roots = [...this.queue].filter((root) => root.isConnected);
    this.queue.clear();
    if (roots.length) this.onPosts(roots);
  }
}
