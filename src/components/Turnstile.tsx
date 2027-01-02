import { useEffect, useRef } from 'react';
import { turnstileSiteKey } from '../lib/submit';

// Cloudflare Turnstile widget (Section C-15). Renders only when the
// Pages Function reports a site key (TURNSTILE_SITE_KEY env); with no
// key configured it renders nothing and forms submit as before.
// The token is verified server-side in functions/api/submit.js.
declare global {
  interface Window { turnstile?: any }
}

let scriptPromise: Promise<void> | null = null;
function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('turnstile load failed'));
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cbRef = useRef(onToken);
  cbRef.current = onToken;

  useEffect(() => {
    let widgetId: string | undefined;
    let cancelled = false;
    (async () => {
      const siteKey = await turnstileSiteKey();
      if (!siteKey || cancelled || !ref.current) return;
      try { await loadScript(); } catch { return; }
      if (cancelled || !ref.current || !window.turnstile) return;
      widgetId = window.turnstile.render(ref.current, {
        sitekey: siteKey,
        callback: (token: string) => cbRef.current(token),
        'expired-callback': () => cbRef.current(''),
        'error-callback': () => cbRef.current(''),
      });
    })();
    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) { try { window.turnstile.remove(widgetId); } catch { /* ignore */ } }
    };
  }, []);

  return <div ref={ref} style={{ margin: '4px 0 14px' }} />;
}
