import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { replace, params } = vi.hoisted(() => ({
  replace: vi.fn(),
  params: { code: 'ada01' as string },
}));

vi.mock('next/navigation', () => ({
  useParams: () => params,
  useRouter: () => ({ replace }),
}));

import ReferralLandingPage from './page';
import { getStoredReferralCode } from '@/lib/referral';

describe('ReferralLandingPage', () => {
  beforeEach(() => {
    localStorage.clear();
    replace.mockReset();
    params.code = 'ada01';
  });

  it('stores the referral code and redirects to the course catalogue', async () => {
    render(<ReferralLandingPage />);

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/courses'));
    expect(getStoredReferralCode()).toBe('ada01');
  });

  it('redirects without storing an invalid code', async () => {
    params.code = 'bad code';
    render(<ReferralLandingPage />);

    await waitFor(() => expect(replace).toHaveBeenCalledWith('/courses'));
    expect(getStoredReferralCode()).toBeUndefined();
  });
});
