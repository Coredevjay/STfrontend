import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { create, submitForReview, registerCourseOnChain, authState } = vi.hoisted(() => ({
  create: vi.fn(),
  submitForReview: vi.fn(),
  registerCourseOnChain: vi.fn(),
  authState: { address: 'GTEST' as string | null },
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('@/lib/api/services', () => ({
  coursesApi: { create, submitForReview },
  uploadsApi: { upload: vi.fn() },
}));
vi.mock('@/lib/stellar/contract', () => ({ registerCourseOnChain }));
vi.mock('@/lib/hooks/use-auth-store', () => ({
  useAuthStore: () => authState,
}));

import CreateCoursePage from '../page';

function fillValidForm() {
  fireEvent.change(screen.getByLabelText(/course title/i), { target: { value: 'Tailoring 101' } });
  fireEvent.change(screen.getByLabelText(/category/i), { target: { value: 'Tailoring' } });
  fireEvent.change(screen.getByLabelText(/course price/i), { target: { value: '50' } });
}

describe('CreateCoursePage submit errors', () => {
  beforeEach(() => {
    create.mockReset();
    submitForReview.mockReset();
    registerCourseOnChain.mockReset();
    authState.address = 'GTEST';
  });

  it('shows a visible network error next to the submit button when the server is unreachable', async () => {
    create.mockRejectedValue(Object.assign(new Error('Network Error'), { isAxiosError: true }));
    render(<CreateCoursePage />);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /register course/i }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/network error/i);
    expect(screen.getByRole('button', { name: /register course/i })).toBeEnabled();
    expect(registerCourseOnChain).not.toHaveBeenCalled();
  });

  it('tells the user to connect a wallet instead of doing nothing', async () => {
    authState.address = null;
    render(<CreateCoursePage />);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /register course/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/connect your wallet/i);
    expect(create).not.toHaveBeenCalled();
  });

  it('passes through server error messages', async () => {
    create.mockRejectedValue(new Error('Course ID already exists'));
    render(<CreateCoursePage />);
    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /register course/i }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Course ID already exists'),
    );
  });
});
