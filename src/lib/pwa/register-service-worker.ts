/**
 * Registers the SorobanLard service worker (/sw.js).
 *
 * Registration is limited to production builds: in development the Next.js dev
 * server serves unhashed assets and hot-reloads modules, which a caching
 * service worker would interfere with.
 */
export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
  if (process.env.NODE_ENV !== 'production') return;

  const register = () => {
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      console.warn('Service worker registration failed', error);
    });
  };

  // Providers mount during hydration, which can happen after `load` — register
  // immediately in that case instead of waiting for an event that already ran.
  if (document.readyState === 'complete') {
    register();
    return;
  }

  window.addEventListener('load', register, { once: true });
}
