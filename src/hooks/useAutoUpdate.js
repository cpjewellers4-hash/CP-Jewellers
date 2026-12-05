import { useEffect } from 'react';
import { getBootVersions } from '../content';

// Keeps an open website up to date without the visitor pressing reload:
//  - every minute (and whenever the tab comes back into view) it asks the
//    server whether the admin published new content or gold rates, and
//  - in the live build, whether a new version of the site was deployed.
// When something changed it refreshes the page by itself — but never while
// the visitor is typing or has a window (bag, search, menu, dialog) open;
// it waits for that to close. Cart and scroll position survive the refresh,
// and the intro animation is skipped for it.

const FLAG = 'cp-auto-reloaded';

/** True once, right after an automatic refresh (so the intro can be skipped). */
export function wasAutoReloaded() {
  try {
    const v = sessionStorage.getItem(FLAG);
    sessionStorage.removeItem(FLAG);
    return !!v;
  } catch { return false; }
}

const entryScript = (html) => html.match(/<script[^>]*type="module"[^>]*src="([^"]+)"/)?.[1] || '';

export function useAutoUpdate(enabled = true, everyMs = 60_000) {
  useEffect(() => {
    if (!enabled) return undefined;
    const base = getBootVersions();
    const current = document.querySelector('script[type="module"][src]')?.getAttribute('src') || '';
    let pending = false;
    let busy = false;

    const busyVisitor = () => {
      const el = document.activeElement;
      const typing = el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
      const overlay = document.querySelector('[role="dialog"], [aria-modal="true"]') || document.documentElement.style.overflow === 'hidden';
      return typing || !!overlay;
    };
    const reloadIfSafe = () => {
      if (!pending) return;
      if (document.visibilityState === 'visible' && busyVisitor()) return; // try again later
      try { sessionStorage.setItem(FLAG, '1'); } catch { /* storage blocked */ }
      window.location.reload();
    };

    const check = async () => {
      if (pending) { reloadIfSafe(); return; }
      if (busy || !navigator.onLine) return;
      busy = true;
      try {
        const r = await fetch('/api/content', { cache: 'no-store' });
        if (r.ok) {
          const v = (await r.json())?.versions || {};
          if (base && ((v.content || 0) !== (base.content || 0) || (v.rates || 0) !== (base.rates || 0))) pending = true;
        }
        if (!pending && import.meta.env.PROD && current) {
          const html = await (await fetch('/', { cache: 'no-store' })).text();
          const next = entryScript(html);
          if (next && next !== current) pending = true;
        }
      } catch { /* offline or server busy — try again next time */ }
      busy = false;
      reloadIfSafe();
    };

    const timer = setInterval(check, everyMs);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', check);
    };
  }, [enabled, everyMs]);
}
