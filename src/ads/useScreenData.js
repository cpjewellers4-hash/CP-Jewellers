import { useEffect, useRef, useState } from 'react';
import { applyContent, fetchContent } from '../content';
import { STORE } from '../data/store';
import { products } from '../data/products';
import { collections } from '../data/collections';
import { SITE } from '../data/site';
import { defaultRates, defaultSettings, sampleScreen } from './defaults';

const CACHE_KEY = 'cp-screen-cache';
const POLL_MS = 30000;

const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE_KEY)); } catch { return null; } };
const writeCache = (d) => { try { localStorage.setItem(CACHE_KEY, JSON.stringify(d)); } catch { /* ignore */ } };

function shape(payload) {
  applyContent(payload); // keep store / products / rates in sync with what's published
  const screen = payload?.screen || sampleScreen();
  return {
    ads: Array.isArray(screen.ads) ? screen.ads : [],
    settings: { ...defaultSettings(), ...(screen.settings || {}) },
    rates: payload?.rates ? { ...defaultRates(), ...payload.rates } : { ...defaultRates(), ...SITE.rates },
    data: { products: [...products], collections: [...collections], store: { ...STORE }, rates: payload?.rates || SITE.rates },
    versions: payload?.versions || {},
  };
}

/**
 * Published ads + rates for the TV. Polls every 30s and only re-renders when a
 * version changes; keeps the last good copy so the TV keeps playing offline.
 */
export function useScreenData() {
  const [state, setState] = useState(() => {
    const cached = readCache();
    return cached ? { ...shape(cached), loading: false, offline: false } : { ads: [], settings: defaultSettings(), rates: defaultRates(), data: {}, versions: {}, loading: true, offline: false };
  });
  const versionKey = useRef('');

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const payload = await fetchContent(8000);
        const key = JSON.stringify(payload.versions || {});
        if (!alive) return;
        if (key !== versionKey.current) {
          versionKey.current = key;
          writeCache(payload);
          setState({ ...shape(payload), loading: false, offline: false });
        } else {
          setState((s) => (s.offline || s.loading ? { ...s, loading: false, offline: false } : s));
        }
      } catch {
        if (alive) setState((s) => ({ ...s, loading: false, offline: true }));
      }
    };
    tick();
    const t = setInterval(tick, POLL_MS);
    const onOnline = () => tick();
    window.addEventListener('online', onOnline);
    return () => { alive = false; clearInterval(t); window.removeEventListener('online', onOnline); };
  }, []);

  return state;
}
