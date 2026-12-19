import { afterEach, describe, expect, it, vi } from 'vitest';
import { getCertificateVerification } from './server';

describe('getCertificateVerification', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the verification payload and never caches the request', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ data: { valid: true, certificate: { id: 'c1' } } }), {
        status: 200,
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(getCertificateVerification('c1')).resolves.toEqual({
      valid: true,
      certificate: { id: 'c1' },
    });
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/certificates\/verify\/c1$/);
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ cache: 'no-store' });
  });

  it('resolves to null for a non-OK response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status: 404 })));
    await expect(getCertificateVerification('missing')).resolves.toBeNull();
  });

  it('resolves to null instead of hanging or throwing when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));
    await expect(getCertificateVerification('c1')).resolves.toBeNull();
  });
});
