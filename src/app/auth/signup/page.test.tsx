import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError } from 'axios';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import SignupPage from './page';
import { authApi } from '@/lib/api/services';

vi.mock('@/lib/api/services', () => ({
  authApi: {
    signupWithEmail: vi.fn(),
  },
}));

const mockSignup = vi.mocked(authApi.signupWithEmail);

describe('Auth SignupPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSignup.mockResolvedValue({ email: 'john@example.com' });
  });

  describe('Field Validation', () => {
    it('shows required field errors when form is submitted empty', async () => {
      const user = userEvent.setup();
      render(<SignupPage />);

      const submitButton = screen.getByRole('button', { name: /signup/i });
      await user.click(submitButton);

      expect(await screen.findByText(/full name is required/i)).toBeInTheDocument();
      expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
      expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
      expect(await screen.findByText(/you must accept the terms to continue/i)).toBeInTheDocument();
    });

    it('shows error for invalid email format', async () => {
      const user = userEvent.setup();
      render(<SignupPage />);

      const emailInput = screen.getByLabelText(/email/i);
      await user.type(emailInput, 'invalid-email');
      
      const submitButton = screen.getByRole('button', { name: /signup/i });
      await user.click(submitButton);

      expect(await screen.findByText(/enter a valid email address/i)).toBeInTheDocument();
    });

    it('shows error when password is less than 8 characters', async () => {
      const user = userEvent.setup();
      render(<SignupPage />);

      const passwordInput = screen.getByPlaceholderText(/create a password/i);
      await user.type(passwordInput, 'short');
      
      const submitButton = screen.getByRole('button', { name: /signup/i });
      await user.click(submitButton);

      expect(await screen.findByText(/password must be at least 8 characters/i)).toBeInTheDocument();
    });

    it('shows error when passwords do not match', async () => {
      const user = userEvent.setup();
      render(<SignupPage />);

      const passwordInput = screen.getByPlaceholderText(/create a password/i);
      await user.type(passwordInput, 'password123');

      const confirmPasswordInput = screen.getByPlaceholderText(/confirm your password/i);
      await user.type(confirmPasswordInput, 'differentpass');

      const submitButton = screen.getByRole('button', { name: /signup/i });
      await user.click(submitButton);

      expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    });

    it('shows error when terms checkbox is unchecked', async () => {
      const user = userEvent.setup();
      render(<SignupPage />);

      // Fill in valid data
      await user.type(screen.getByLabelText(/full name/i), 'John Doe');
      await user.type(screen.getByLabelText(/email/i), 'john@example.com');
      await user.type(screen.getByPlaceholderText(/create a password/i), 'password123');
      
      // Don't check the terms checkbox
      const submitButton = screen.getByRole('button', { name: /signup/i });
      await user.click(submitButton);

      expect(await screen.findByText(/you must accept the terms to continue/i)).toBeInTheDocument();
    });
  });

  const fillAndSubmit = async (email = 'john@example.com') => {
    const user = userEvent.setup();
    render(<SignupPage />);

    await user.type(screen.getByLabelText(/full name/i), 'John Doe');
    await user.type(screen.getByLabelText(/email/i), email);
    await user.type(screen.getByPlaceholderText(/create a password/i), 'password123');
    await user.type(screen.getByPlaceholderText(/confirm your password/i), 'password123');
    await user.click(screen.getByRole('checkbox', { name: /terms and privacy policy/i }));
    await user.click(screen.getByRole('button', { name: /signup/i }));
  };

  describe('Successful Registration', () => {
    it('creates the account via the API and asks the user to check their email', async () => {
      await fillAndSubmit();

      expect(await screen.findByText(/check your email/i)).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      expect(mockSignup).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });
      expect(screen.queryByRole('button', { name: /signup/i })).not.toBeInTheDocument();
    });

    it('shows loading state during submission', async () => {
      mockSignup.mockReturnValue(new Promise(() => {}));
      await fillAndSubmit();

      await waitFor(() => {
        const loadingButton = screen.getByRole('button', { name: /creating account/i });
        expect(loadingButton).toBeDisabled();
      });
    });
  });

  describe('API Error Handling', () => {
    it('displays email already registered error on 409', async () => {
      mockSignup.mockRejectedValue(Object.assign(new AxiosError('Conflict'), { response: { status: 409 } }));
      await fillAndSubmit('existing@example.com');

      expect(await screen.findByText(/email already registered/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /signup/i })).toBeInTheDocument();
    });

    it('displays a generic error for other failures', async () => {
      mockSignup.mockRejectedValue(new Error('Network Error'));
      await fillAndSubmit();

      expect(await screen.findByText(/something went wrong/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /signup/i })).toBeInTheDocument();
    });
  });
});