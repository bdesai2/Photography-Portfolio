// Google Analytics loads only after someone accepts, and never before.
const ID = import.meta.env.REACT_APP_GA_MEASUREMENT_ID;
const COOKIE = 'photofy_analytics_consent'; // same name as the old site, so past choices still count

let ga = null;

export function consent() {
  const match = typeof document !== 'undefined' && document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=(true|false)`));
  return match ? match[1] === 'true' : null;
}

export function saveConsent(accepted) {
  document.cookie = `${COOKIE}=${accepted}; path=/; max-age=31536000; SameSite=Lax`;
}

export const analyticsConfigured = Boolean(ID);

export async function startAnalytics() {
  if (!ID || ga || !consent()) return;
  const mod = await import('react-ga4');
  ga = mod.default?.default || mod.default;
  ga.initialize(ID, { gtagOptions: { send_page_view: false } });
  pageView(window.location.pathname);
}

export function pageView(path) {
  ga?.send({ hitType: 'pageview', page: path, title: document.title });
}

export function track(name, params) {
  ga?.event(name, params);
}
