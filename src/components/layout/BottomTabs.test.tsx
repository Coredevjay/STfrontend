import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import BottomTabs from './BottomTabs';

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard/home',
}));

vi.mock('@/lib/hooks/use-notification-store', () => ({
  useNotificationStore: (selector: (state: {
    notifications: Array<{ read: boolean }>;
    fetched: boolean;
    fetchNotifications: () => Promise<void>;
  }) => unknown) =>
    selector({
      notifications: [{ read: false }, { read: true }],
      fetched: true,
      fetchNotifications: vi.fn(async () => {}),
    }),
}));

describe('BottomTabs', () => {
  it('renders accessible 44px-or-larger mobile navigation targets', () => {
    render(<BottomTabs />);

    expect(screen.getByRole('navigation', { name: 'Mobile navigation' })).toBeInTheDocument();
    const home = screen.getByRole('link', { name: 'Home' });
    expect(home).toHaveAttribute('aria-current', 'page');
    expect(home.className).toContain('min-h-[56px]');
  });

  it('shows the unread notification count', () => {
    render(<BottomTabs />);
    expect(screen.getByLabelText('Notifications, 1 unread')).toBeInTheDocument();
  });
});
