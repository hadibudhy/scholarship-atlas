'use client';

import { useEffect, useState } from 'react';
import {
  getStoredAnalyticsConsent,
  isAnalyticsConsentRequired,
  setAnalyticsConsent,
  syncStoredAnalyticsConsent,
  trackPageView,
  type AnalyticsConsentState,
} from '@/lib/analytics';

export function AnalyticsConsentBanner() {
  const [consent, setConsent] = useState<AnalyticsConsentState>('unset');
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = syncStoredAnalyticsConsent();
    setConsent(stored);
    if (isAnalyticsConsentRequired() && stored === 'unset') {
      setOpen(true);
    }
  }, []);

  if (!mounted || !isAnalyticsConsentRequired()) return null;

  const choose = (granted: boolean) => {
    setAnalyticsConsent(granted);
    if (granted && typeof window !== 'undefined') {
      trackPageView(window.location.pathname);
    }
    setConsent(granted ? 'granted' : 'denied');
    setOpen(false);
  };

  const privacyHref = typeof window !== 'undefined' && window.location.pathname.startsWith('/scholarship-atlas/')
    ? '/scholarship-atlas/privacy/'
    : '/privacy/';

  if (!open) {
    return (
      <div
        style={{
          position: 'fixed',
          bottom: '0.75rem',
          right: '0.75rem',
          zIndex: 50,
        }}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Manage analytics preferences"
          style={{
            fontSize: '0.75rem',
            padding: '0.35rem 0.65rem',
            borderRadius: '0.375rem',
            border: '1px solid #cbd5e1',
            background: '#ffffff',
            color: '#0f172a',
            cursor: 'pointer',
          }}
        >
          Analytics: {consent === 'granted' ? 'On' : 'Off'}
        </button>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Analytics consent"
      style={{
        position: 'fixed',
        bottom: '1rem',
        left: '1rem',
        right: '1rem',
        maxWidth: '40rem',
        margin: '0 auto',
        zIndex: 60,
        padding: '1rem 1.25rem',
        borderRadius: '0.5rem',
        border: '1px solid #cbd5e1',
        background: '#ffffff',
        color: '#0f172a',
        boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.45, flex: '1 1 18rem' }}>
        Scholarship Atlas uses optional Google Analytics only if you accept. No tracking script loads until you opt in.{' '}
        <a href={privacyHref} style={{ textDecoration: 'underline' }}>
          Privacy policy
        </a>
        .
      </p>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button
          type="button"
          onClick={() => choose(false)}
          style={{
            padding: '0.45rem 0.85rem',
            borderRadius: '0.375rem',
            border: '1px solid #94a3b8',
            background: '#ffffff',
            color: '#0f172a',
            cursor: 'pointer',
          }}
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          style={{
            padding: '0.45rem 0.85rem',
            borderRadius: '0.375rem',
            border: '1px solid #0f172a',
            background: '#0f172a',
            color: '#ffffff',
            cursor: 'pointer',
          }}
        >
          Accept analytics
        </button>
      </div>
    </div>
  );
}

export { getStoredAnalyticsConsent };
