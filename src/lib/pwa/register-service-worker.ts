export async function registerServiceWorker(): Promise<void> {
  if (
    process.env.NODE_ENV !== 'production' ||
    !('serviceWorker' in navigator)
  ) {
    return;
  }

  await navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.warn('Service worker registration failed', error);
  });
}
