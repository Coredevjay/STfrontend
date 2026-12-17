import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

let pathnameMock = '/dashboard/home';

vi.mock('next/navigation', () => ({
  usePathname: () => pathnameMock,
}));

vi.mock('@/lib/api/services', () => ({
  notificationsApi: {
    list: vi.fn().mockResolvedValue({ data: [] }),
    markRead: vi.fn(),
    markAllRead: vi.fn(),
  },
}));

import { BottomTabs } from './BottomTabs';
import { useNotificationStore, MOCK_NOTIFICATIONS } from '@/lib/hooks/use-notification-store';

describe('BottomTabs', () => {
  beforeEach(() => {
    pathnameMock = '/dashboard/home';
    useNotificationStore.setState({
      notifications: [],
      loading: false,
      fetched: true,
    });
  });

  it('renders all five tabs with valid app routes', () => {
    render(<BottomTabs />);

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/dashboard/home');
    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('href', '/dashboard/courses');
    expect(screen.getByRole('link', { name: 'Wishlist' })).toHaveAttribute('href', '/dashboard/wishlist');
    expect(screen.getByRole('link', { name: 'Notifications' })).toHaveAttribute('href', '/notifications');
    expect(screen.getByRole('link', { name: 'Account' })).toHaveAttribute('href', '/dashboard/profile');
  });

  it('marks the tab matching the current path as current', () => {
    pathnameMock = '/dashboard/courses';
    render(<BottomTabs />);

    expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it('announces unread notifications on the Notifications tab', async () => {
    const unread = MOCK_NOTIFICATIONS.filter((n) => !n.read);
    useNotificationStore.setState({
      notifications: unread,
      fetched: true,
    });
    render(<BottomTabs />);

    expect(
      await screen.findByRole('link', { name: `Notifications, ${unread.length} unread` }),
    ).toBeInTheDocument();
  });
});
