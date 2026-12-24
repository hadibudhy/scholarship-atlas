import assert from 'node:assert/strict';

process.env.NODE_ENV = 'production';
process.env.VITE_ANALYTICS_REQUIRE_CONSENT = 'true';

const queued = [];
const storage = new Map();
const appended = [];
Object.assign(globalThis, {
  __SCHOLARSHIP_ATLAS_GA_MEASUREMENT_ID__: 'G-TEST123456',
  window: {
    location: { hostname: 'example.test', origin: 'https://example.test', pathname: '/scholarship-atlas/directory/' },
    dataLayer: queued,
    localStorage: {
      getItem: (k) => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, String(v)),
    },
  },
  document: {
    head: { append: (el) => appended.push(el) },
    createElement: () => ({}),
  },
});

const {
  ANALYTICS_CONSENT_KEY,
  loadAnalytics,
  normalizedRoutePath,
  sanitizeAnalyticsProperties,
  serverAnalyticsBootstrap,
  setAnalyticsConsent,
  trackEvent,
  trackPageView,
} = await import('../lib/analytics.ts');

assert.equal(normalizedRoutePath('/scholarship-atlas/directory/'), '/directory/');
assert.equal(normalizedRoutePath('/directory/'), '/directory/');

// Consent-first default: nothing loads or tracks before opt-in.
assert.equal(serverAnalyticsBootstrap(), null, 'SSR bootstrap must be disabled when consent is required');
loadAnalytics();
trackPageView('/directory');
trackEvent('scholarship_search', { query_length: 4, results_count: 2 });
assert.equal(queued.length, 0, 'no events may be queued before consent is granted');
assert.equal(appended.length, 0, 'GA script must not be injected before consent is granted');

// PII stripping check.
assert.deepEqual(
  sanitizeAnalyticsProperties({ provider: 'DAAD', email: 'a@b.com', user_phone: '123', query_length: 5 }),
  { provider: 'DAAD', query_length: 5 },
);

// After opt-in: initializes once and queues events.
setAnalyticsConsent(true);
assert.equal(storage.get(ANALYTICS_CONSENT_KEY), 'granted');
assert.equal(globalThis.window['ga-disable-G-TEST123456'], false);
const afterInit = queued.length;
assert.ok(afterInit >= 2, 'initialization must queue js and config commands');
trackPageView('/directory');
assert.equal(queued.length, afterInit + 1, 'one route change must queue one page view');
trackEvent('scholarship_search', { query_length: 4, results_count: 2 });
assert.equal(queued.length, afterInit + 2, 'one product action must queue one event');

// After withdrawal: stops further tracking immediately.
setAnalyticsConsent(false);
assert.equal(storage.get(ANALYTICS_CONSENT_KEY), 'denied');
assert.equal(globalThis.window['ga-disable-G-TEST123456'], true);
const afterWithdraw = queued.length;
trackPageView('/about');
trackEvent('guide_view', { guide_slug: 'about' });
assert.equal(queued.length, afterWithdraw, 'no events may be queued after consent withdrawal');
console.log('Analytics consent gate tests passed (default-off, opt-in, PII strip, withdrawal).');
