import { useEffect } from 'react';
import { getCookieConsent } from './cookieConsent';

const GTM_ID = 'GTM-KBM4GQT9';
const GTM_SRC = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;

export const loadGoogleTagManager = () => {
  if (typeof window === 'undefined') return;
  // Check for the script tag itself rather than window.dataLayer: the cookie settings page
  // resets dataLayer on decline, which used to block GTM from loading again after a new accept.
  if (document.querySelector(`script[src="${GTM_SRC}"]`)) return;

  window.dataLayer = window.dataLayer || [];
  // The standard GTM bootstrap event; without it "Page View"/"Initialization" triggers never fire.
  window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

  const script = document.createElement('script');
  script.src = GTM_SRC;
  script.async = true;
  document.head.appendChild(script);
};

export const useGoogleTagManager = () => {
  useEffect(() => {
    if (getCookieConsent()) {
      loadGoogleTagManager();
    }
  }, []);

  return { loadGoogleTagManager };
};
