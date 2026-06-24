(function loadLinkedInFeedClarity() {
  if (globalThis.__linkedinFeedClarityLoaded) return;
  globalThis.__linkedinFeedClarityLoaded = true;

  const url = chrome.runtime.getURL('src/content/index.js');
  import(url).catch((error) => {
    console.error('[linkedin-bs-filter] failed to load content module', error);
  });
})();
