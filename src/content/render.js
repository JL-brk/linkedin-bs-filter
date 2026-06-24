const HIDDEN_CLASS = 'lfc-hidden';
const COLLAPSED_CLASS = 'lfc-collapsed';
const DIMMED_CLASS = 'lfc-dimmed';
const PLACEHOLDER_CLASS = 'lfc-placeholder';
const MANAGED_ATTR = 'data-lfc-managed';
const UI_ATTR = 'data-lfc-ui';

function reasonText(decision) {
  return decision.reasons?.length ? decision.reasons.join(' / ') : 'feed noise';
}

function ensurePlaceholder(post, decision) {
  let placeholder = post.previousElementSibling;
  if (!placeholder?.classList?.contains(PLACEHOLDER_CLASS)) {
    placeholder = document.createElement('div');
    placeholder.className = PLACEHOLDER_CLASS;
    placeholder.setAttribute(UI_ATTR, '1');
    post.parentElement?.insertBefore(placeholder, post);
  }

  placeholder.replaceChildren();
  const text = document.createElement('span');
  text.textContent = `Hidden: ${reasonText(decision)}`;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Show';
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    revealPost(post);
  });
  placeholder.append(text, button);
  return placeholder;
}

export function revealPost(post) {
  post.classList.remove(HIDDEN_CLASS, COLLAPSED_CLASS, DIMMED_CLASS);
  post.removeAttribute('aria-hidden');
  post.dataset.lfcRevealed = 'true';
  const placeholder = post.previousElementSibling;
  if (placeholder?.classList?.contains(PLACEHOLDER_CLASS)) placeholder.remove();
}

export function clearPost(post) {
  post.classList.remove(HIDDEN_CLASS, COLLAPSED_CLASS, DIMMED_CLASS);
  post.removeAttribute('aria-hidden');
  post.removeAttribute(MANAGED_ATTR);
  const placeholder = post.previousElementSibling;
  if (placeholder?.classList?.contains(PLACEHOLDER_CLASS)) placeholder.remove();
}

export function clearAllManagedPosts(root = document) {
  root.querySelectorAll(`[${MANAGED_ATTR}]`).forEach(clearPost);
  root.querySelectorAll(`.${PLACEHOLDER_CLASS}`).forEach((node) => node.remove());
}

export function applyRendering(post, decision, settings) {
  if (post.dataset.lfcRevealed === 'true' && decision.action !== 'hide') return 'kept';
  post.setAttribute(MANAGED_ATTR, '1');
  post.classList.remove(HIDDEN_CLASS, COLLAPSED_CLASS, DIMMED_CLASS);

  if (!settings.enabled || decision.action === 'keep') {
    clearPost(post);
    return 'kept';
  }

  if (decision.action === 'hide' && decision.mode === 'silent') {
    const placeholder = post.previousElementSibling;
    if (placeholder?.classList?.contains(PLACEHOLDER_CLASS)) placeholder.remove();
    post.classList.add(HIDDEN_CLASS);
    post.setAttribute('aria-hidden', 'true');
    return 'hidden';
  }

  if (decision.mode === 'dim') {
    post.classList.add(DIMMED_CLASS);
    return 'collapsed';
  }

  ensurePlaceholder(post, decision);
  post.classList.add(COLLAPSED_CLASS);
  post.setAttribute('aria-hidden', 'true');
  return 'collapsed';
}
