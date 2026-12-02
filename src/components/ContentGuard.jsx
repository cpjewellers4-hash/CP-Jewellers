import { useEffect, useState } from 'react';
import { STORE } from '../data/store';

/**
 * Deterrents against copying photos and capturing the site (public site only).
 * A web page cannot truly block screenshots or screen recording — browsers
 * don't allow it — so this makes casual capture harder and less useful:
 *  - right-click / long-press "save image" and dragging photos are blocked
 *  - Ctrl/⌘+S and Ctrl/⌘+P are blocked, and printing shows a notice only
 *  - PrintScreen hides the page for a moment and clears the clipboard
 *  - the site blurs behind a brand screen whenever it loses focus or goes to
 *    the background (snipping tools, recorders' pickers, the phone's app
 *    switcher preview)
 * Every photo also carries the C.P. Jewellers mark (ImageMark), so whatever
 * does get captured is branded.
 */
export default function ContentGuard() {
  const [shield, setShield] = useState(false);

  useEffect(() => {
    let flashTimer = 0;
    const on = () => setShield(true);
    const off = () => { if (document.visibilityState === 'visible' && document.hasFocus()) setShield(false); };
    const flash = (ms = 1500) => { clearTimeout(flashTimer); setShield(true); flashTimer = setTimeout(off, ms); };

    const onContext = (e) => { if (e.target.closest?.('img, video, picture, [data-mark]')) e.preventDefault(); };
    const onDrag = (e) => { if (e.target.closest?.('img, video, picture')) e.preventDefault(); };
    const onKeyDown = (e) => {
      const k = e.key?.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'p')) { e.preventDefault(); flash(900); }
      // macOS screenshot shortcuts (⌘⇧3/4/5) — we usually see the keys before the capture
      if (e.metaKey && e.shiftKey && ['3', '4', '5', 's'].includes(k)) flash(2500);
      if (k === 'printscreen') flash(2500);
    };
    const onKeyUp = (e) => {
      if (e.key?.toLowerCase() !== 'printscreen') return;
      flash(2500);
      navigator.clipboard?.writeText?.(`© ${STORE.name} — screenshots are disabled`).catch(() => {});
    };
    const onVis = () => (document.visibilityState === 'hidden' ? on() : off());
    // clicking into the map iframe also blurs the window — that's not a capture
    const onBlur = () => setTimeout(() => { if (document.activeElement?.tagName !== 'IFRAME') on(); }, 0);

    document.addEventListener('contextmenu', onContext);
    document.addEventListener('dragstart', onDrag);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', off);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('beforeprint', on);
    window.addEventListener('afterprint', off);
    document.documentElement.classList.add('guarded');
    return () => {
      clearTimeout(flashTimer);
      document.removeEventListener('contextmenu', onContext);
      document.removeEventListener('dragstart', onDrag);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', off);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('beforeprint', on);
      window.removeEventListener('afterprint', off);
      document.documentElement.classList.remove('guarded');
    };
  }, []);

  return (
    <div
      aria-hidden={!shield}
      className={`content-shield fixed inset-0 z-[2000] grid place-items-center transition-opacity duration-150 ${shield ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      onClick={() => setShield(false)}
    >
      <div className="text-center text-champagne">
        <p className="font-display text-3xl tracking-[0.18em] text-cream sm:text-4xl">{STORE.wordmark}</p>
        <p className="mt-2 text-sm">{STORE.hindiName}</p>
        <p className="label mt-6 text-xs text-gold">Tap to continue viewing</p>
      </div>
    </div>
  );
}
