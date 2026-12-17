'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Heart, User, Bell } from 'lucide-react';
import { useNotificationStore } from '@/lib/hooks/use-notification-store';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/dashboard/home', label: 'Home', icon: Home },
  { href: '/dashboard/courses', label: 'Courses', icon: BookOpen },
  { href: '/dashboard/wishlist', label: 'Wishlist', icon: Heart },
  { href: '/notifications', label: 'Notifications', icon: Bell, showBadge: true },
  { href: '/dashboard/profile', label: 'Account', icon: User },
] as const;

export function BottomTabs() {
  const pathname = usePathname();
  const unreadCount = useNotificationStore((state) =>
    state.notifications.filter((notification) => !notification.read).length,
  );
  const fetched = useNotificationStore((state) => state.fetched);
  const fetchNotifications = useNotificationStore((state) => state.fetchNotifications);

  useEffect(() => {
    if (!fetched) void fetchNotifications();

    const refreshNotifications = () => void fetchNotifications();
    window.addEventListener('sorobanlard:notifications-updated', refreshNotifications);
    return () => window.removeEventListener('sorobanlard:notifications-updated', refreshNotifications);
  }, [fetched, fetchNotifications]);

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-ink-100 bg-white md:hidden"
    >
      <ul className="flex justify-around">
        {TABS.map(({ href, label, icon: Icon, ...rest }) => {
          const active = pathname === href || pathname.startsWith(href + '/');
          const showBadge = 'showBadge' in rest && rest.showBadge;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                aria-label={
                  showBadge && unreadCount > 0
                    ? `${label}, ${unreadCount} unread`
                    : label
                }
                className={cn(
                  'flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-2 py-2 text-[11px] font-medium transition-colors',
                  active ? 'text-sorobanlard-primary' : 'text-ink-500 hover:text-ink-800',
                )}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {showBadge && unreadCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sorobanlard-primary px-1 text-[10px] font-bold leading-none text-white"
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default BottomTabs;
