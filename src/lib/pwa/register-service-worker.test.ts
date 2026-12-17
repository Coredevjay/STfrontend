import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { registerServiceWorker } from './register-service-worker';

describe('registerServiceWorker', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'test');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    delete (navigator as { serviceWorker?: unknown }).serviceWorker;
  });

  it('does nothing outside production builds', () => {
    const register = vi.fn();
    Object.defineProperty(navigator, 'serviceWorker', {
      value: { register },
      configurable: true,
    });

    registerServiceWorker();

    expect(register).not.toHaveBeenCalled();
  });

  it('registers /sw.js on window load in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const register = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'serviceWorker', {
      value: { register },
      configurable: true,
    });
    Object.defineProperty(document, 'readyState', { value: 'loading', configurable: true });

    registerServiceWorker();
    expect(register).not.toHaveBeenCalled();

    window.dispatchEvent(new Event('load'));
    expect(register).toHaveBeenCalledWith('/sw.js');
  });

  it('registers immediately when the document has already loaded', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const register = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'serviceWorker', {
      value: { register },
      configurable: true,
    });
    Object.defineProperty(document, 'readyState', { value: 'complete', configurable: true });

    registerServiceWorker();
    expect(register).toHaveBeenCalledWith('/sw.js');
  });

  it('does not throw when service workers are unsupported', () => {
    vi.stubEnv('NODE_ENV', 'production');
    expect(() => registerServiceWorker()).not.toThrow();
  });
});
