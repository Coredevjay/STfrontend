import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import VerifyEmailClient from './VerifyEmailClient';
import { authApi } from '@/lib/api/services';

vi.mock('@/lib/api/services', () => ({
  authApi: {
    verifyEmail: vi.fn(),
  },
}));

const mockVerify = vi.mocked(authApi.verifyEmail);

describe('VerifyEmailClient', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('verifies the token from the link and confirms success', async () => {
    mockVerify.mockResolvedValue({ verified: true });
    render(<VerifyEmailClient token="abc123" />);

    expect(await screen.findByText('Email verified')).toBeInTheDocument();
    expect(mockVerify).toHaveBeenCalledTimes(1);
    expect(mockVerify).toHaveBeenCalledWith('abc123');
    expect(screen.getByRole('link', { name: /go to login/i })).toHaveAttribute('href', '/login');
  });

  it('shows a failure message when the API rejects the token', async () => {
    mockVerify.mockRejectedValue(new Error('Invalid token'));
    render(<VerifyEmailClient token="expired" />);

    expect(await screen.findByText('Verification failed')).toBeInTheDocument();
  });

  it('shows a failure message without calling the API when no token is present', async () => {
    render(<VerifyEmailClient />);

    expect(screen.getByText('Verification failed')).toBeInTheDocument();
    expect(mockVerify).not.toHaveBeenCalled();
  });
});
