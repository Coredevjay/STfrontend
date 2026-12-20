import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { redeem, success } = vi.hoisted(() => ({ redeem: vi.fn(), success: vi.fn() }));

vi.mock('@/lib/api/services', () => ({
  enrollmentCodesApi: { redeem },
}));
vi.mock('@/lib/hooks/use-toast', () => ({
  useToast: () => ({ success, error: vi.fn() }),
}));

import { RedeemCodeForm } from './RedeemCodeForm';

const ENROLLMENT = { id: 'e1', course: { id: 'c1', title: 'Tailoring 101' } };

describe('RedeemCodeForm', () => {
  beforeEach(() => {
    redeem.mockReset();
    success.mockReset();
  });

  it('shows a validation error and does not call the API for an empty code', async () => {
    render(<RedeemCodeForm />);
    fireEvent.click(screen.getByRole('button', { name: /redeem code/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter an enrollment code.');
    expect(redeem).not.toHaveBeenCalled();
  });

  it('redeems the trimmed, upper-cased code and reports the enrollment', async () => {
    redeem.mockResolvedValue(ENROLLMENT);
    const onRedeemed = vi.fn();
    render(<RedeemCodeForm onRedeemed={onRedeemed} />);

    fireEvent.change(screen.getByLabelText(/have an enrollment code/i), {
      target: { value: '  gift-2026 ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /redeem code/i }));

    await waitFor(() => expect(onRedeemed).toHaveBeenCalledWith(ENROLLMENT));
    expect(redeem).toHaveBeenCalledWith('GIFT-2026');
    expect(success).toHaveBeenCalledWith(
      expect.objectContaining({ description: expect.stringContaining('Tailoring 101') }),
    );
  });

  it('shows the server error inline and keeps the user on the form', async () => {
    redeem.mockRejectedValue(new Error('Code has already been used.'));
    const onRedeemed = vi.fn();
    render(<RedeemCodeForm onRedeemed={onRedeemed} />);

    fireEvent.change(screen.getByLabelText(/have an enrollment code/i), {
      target: { value: 'USED-CODE' },
    });
    fireEvent.click(screen.getByRole('button', { name: /redeem code/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Code has already been used.');
    expect(onRedeemed).not.toHaveBeenCalled();
    expect(success).not.toHaveBeenCalled();
  });
});
