import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const pushMock = vi.fn();
let pathnameMock = '/';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock, replace: vi.fn() }),
  usePathname: () => pathnameMock,
}));

vi.mock('@/components/layout/ThemeToggle', () => ({
  default: () => null,
}));

vi.mock('@/lib/api/services', () => ({
  notificationsApi: {
    list: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

import { TopBar } from './TopBar';
import { useAuthStore } from '@/lib/hooks/use-auth-store';
import type { User } from '@/types';

const student: User = {
  id: 'u-1',
  name: 'Test Student',
  email: 'student@example.com',
  role: 'STUDENT',
} as User;

describe('TopBar mobile menu', () => {
  beforeEach(() => {
    pushMock.mockClear();
    pathnameMock = '/';
    useAuthStore.setState({
      address: null,
      token: null,
      user: null,
      isConnected: false,
    });
  });

  it('opens the mobile menu with main nav and category links', () => {
    render(<TopBar />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));

    const menu = screen.getByRole('navigation', { name: 'Mobile main navigation' });
    expect(menu).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('href', '/courses');
    expect(screen.getByRole('link', { name: 'Photography' })).toHaveAttribute(
      'href',
      '/categories/photography',
    );
    expect(screen.getByRole('link', { name: 'Makeup Artistry' })).toHaveAttribute(
      'href',
      '/categories/makeup-artistry',
    );
  });

  it('submits mobile search to /search and closes the menu', () => {
    render(<TopBar />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = document.getElementById('topbar-mobile-menu')!;
    const input = within(menu as HTMLElement).getByRole('textbox', { name: 'Search courses' });
    fireEvent.change(input, { target: { value: '  tailoring  ' } });
    fireEvent.submit(input.closest('form')!);

    expect(pushMock).toHaveBeenCalledWith('/search?q=tailoring');
    expect(screen.queryByRole('navigation', { name: 'Mobile main navigation' })).not.toBeInTheDocument();
  });

  it('closes on Escape and returns focus to the menu button', () => {
    render(<TopBar />);

    const toggle = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.click(toggle);
    expect(screen.getByRole('navigation', { name: 'Mobile main navigation' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('navigation', { name: 'Mobile main navigation' })).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it('closes on pointer down outside the header', () => {
    render(
      <div>
        <TopBar />
        <button type="button">outside</button>
      </div>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(screen.getByRole('navigation', { name: 'Mobile main navigation' })).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole('button', { name: 'outside' }));

    expect(screen.queryByRole('navigation', { name: 'Mobile main navigation' })).not.toBeInTheDocument();
  });

  it('shows account links for connected users', () => {
    useAuthStore.setState({ isConnected: true, user: student });
    render(<TopBar />);

    fireEvent.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(screen.getByText('Your account')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'My Courses' })).toHaveAttribute(
      'href',
      '/dashboard/my-courses',
    );
    expect(screen.getByRole('link', { name: 'Wishlist' })).toHaveAttribute(
      'href',
      '/dashboard/wishlist',
    );
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute(
      'href',
      '/dashboard/profile',
    );
  });
});
