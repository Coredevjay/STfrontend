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
    <nav aria-label="Mobile navigation" className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t border-ink-100 bg-white px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
      <Link href="/dashboard/home" aria-current={pathname === '/dashboard/home' ? 'page' : undefined} className="flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-1 text-xs text-ink-600 aria-[current=page]:text-saffron-700">
        <Home className="w-5 h-5" />
        Home
      </Link>
      <Link href="/dashboard/courses" aria-current={pathname.startsWith('/dashboard/courses') ? 'page' : undefined} className="flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-1 text-xs text-ink-600 aria-[current=page]:text-saffron-700">
        <BookOpen className="w-5 h-5" />
        Courses
      </Link>
      <Link href="/dashboard/wishlist" aria-current={pathname === '/dashboard/wishlist' ? 'page' : undefined} className="flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-1 text-xs text-ink-600 aria-[current=page]:text-saffron-700">
        <Heart className="w-5 h-5" />
        Wishlist
      </Link>
      <Link
        href="/notifications"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-current={pathname === '/notifications' ? 'page' : undefined}
        className="flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-1 text-xs text-ink-600 aria-[current=page]:text-saffron-700"
      >
        <span className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-sorobanlard-primary px-1 text-[10px] font-bold leading-none text-white"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </span>
        Notifications
      </Link>
      <Link href="/dashboard/profile" aria-current={pathname === '/dashboard/profile' ? 'page' : undefined} className="flex min-h-[56px] min-w-[64px] flex-col items-center justify-center gap-1 text-xs text-ink-600 aria-[current=page]:text-saffron-700">
        <User className="w-5 h-5" />
        Account
      </Link>
    </nav>
  );
}

export default BottomTabs;
