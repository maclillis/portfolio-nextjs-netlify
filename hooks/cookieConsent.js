import { useSyncExternalStore } from 'react';

export const COOKIE_CONSENT_KEY = 'trackingAllowed';

const listeners = new Set();

export const setCookieConsent = (consent) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(COOKIE_CONSENT_KEY, consent ? 'true' : 'false');
    listeners.forEach((listener) => listener());
  }
};

export const getCookieConsent = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(COOKIE_CONSENT_KEY) === 'true';
  }
  return false;
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// Consent lives in localStorage; this keeps every component that reads it in sync
// (and renders "no consent" on the server, so hydration never mismatches).
export const useCookieConsent = () => useSyncExternalStore(subscribe, getCookieConsent, () => false);
