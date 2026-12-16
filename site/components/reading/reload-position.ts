// WebKit can restore an earlier native offset after a scroll followed by an
// immediate reload. One tab-local handoff, without a URL or Continue update.
const slot = 'vctw.reload-offset';

// Serialized alongside the size bootstrap. Cancel only this pending handoff
// if the reader acts while the chapter's client scripts are still loading.
function guardPendingReload(key: string) {
  try {
    if (window.navigation?.activation?.navigationType !== 'reload' || !sessionStorage.getItem(key)) return;
    const guard = new AbortController();
    const cancel = () => {
      guard.abort();
      try { sessionStorage.removeItem(key); } catch { /* Storage can become unavailable. */ }
    };
    for (const type of ['wheel', 'pointerdown', 'touchstart', 'keydown', 'hashchange', 'popstate']) {
      window.addEventListener(type, cancel, { capture: true, passive: true, signal: guard.signal });
    }
    window.addEventListener('pagehide', () => guard.abort(), { once: true, signal: guard.signal });
  } catch { /* Optional storage. */ }
}

export function getReloadGuard() {
  return '(' + guardPendingReload.toString() + ')(' + JSON.stringify(slot) + ');';
}

export function rememberReloadPosition(event: PageTransitionEvent) {
  const id = window.navigation?.currentEntry?.id;
  if (event.persisted || !id || location.search || location.hash || history.scrollRestoration !== 'auto') return;
  try {
    sessionStorage.setItem(slot, JSON.stringify({
      id, y: scrollY, width: innerWidth, height: innerHeight, length: document.documentElement.scrollHeight,
    }));
  } catch { /* Native history still works without storage. */ }
}

export function takeReloadPosition() {
  try {
    const raw = sessionStorage.getItem(slot);
    if (!raw) return;
    sessionStorage.removeItem(slot);
    const nav = window.navigation;
    const activation = nav?.activation;
    if (activation?.navigationType !== 'reload' || !activation.from?.id ||
        activation.from.url !== location.href || location.hash || location.search) return;
    const saved = JSON.parse(raw);
    if (saved?.id !== activation.from.id || !Number.isFinite(saved.y) || saved.y < 0) return;

    // Check geometry after hydration and native scroll restoration. If either
    // the route or layout has changed, leave the browser's position alone.
    return () => {
      if (nav.currentEntry?.key !== activation.entry.key || activation.from?.url !== location.href ||
          history.scrollRestoration !== 'auto' || saved.width !== innerWidth || saved.height !== innerHeight ||
          saved.length !== document.documentElement.scrollHeight || saved.y > saved.length - innerHeight ||
          scrollY === saved.y) return;
      window.scrollTo({ top: saved.y, behavior: 'instant' });
    };
  } catch { /* Missing or corrupt storage cannot prevent reading. */ }
}
