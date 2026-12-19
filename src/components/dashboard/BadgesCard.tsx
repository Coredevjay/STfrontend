'use client';

import React, { useEffect, useState } from 'react';
import { loadStreakData } from '@/components/dashboard/StreakTracker';

export interface BadgeStats {
  longestStreak: number;
  activityDays: string[];
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  isEarned: (stats: BadgeStats) => boolean;
}

export const BADGES: BadgeDefinition[] = [
  {
    id: 'first-step',
    name: 'First Step',
    description: 'Complete your first learning session',
    icon: '🎯',
    isEarned: (s) => s.activityDays.length >= 1,
  },
  {
    id: 'streak-3',
    name: 'On a Roll',
    description: 'Reach a 3-day learning streak',
    icon: '🔥',
    isEarned: (s) => s.longestStreak >= 3,
  },
  {
    id: 'streak-7',
    name: 'Week Warrior',
    description: 'Reach a 7-day learning streak',
    icon: '⚡',
    isEarned: (s) => s.longestStreak >= 7,
  },
  {
    id: 'streak-30',
    name: 'Unstoppable',
    description: 'Reach a 30-day learning streak',
    icon: '🏆',
    isEarned: (s) => s.longestStreak >= 30,
  },
];

export function getBadges(stats: BadgeStats) {
  return BADGES.map((badge) => ({ ...badge, earned: badge.isEarned(stats) }));
}

export function BadgesCard({ className = '' }: { className?: string }) {
  const [stats, setStats] = useState<BadgeStats | null>(null);

  useEffect(() => {
    const data = loadStreakData();
    setStats({ longestStreak: data.longestStreak, activityDays: data.activityDays });
  }, []);

  if (!stats) return null;

  const badges = getBadges(stats);
  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <div className={`card p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Badges</h3>
        <span className="text-xs text-ink-500">
          {earnedCount} / {badges.length} earned
        </span>
      </div>

      <ul className="grid grid-cols-2 gap-2">
        {badges.map((badge) => (
          <li
            key={badge.id}
            data-testid={`badge-${badge.id}`}
            data-earned={badge.earned ? 'true' : 'false'}
            className={`flex items-start gap-2 rounded p-2 border ${
              badge.earned ? 'border-sorobanlard-primary/40 bg-sorobanlard-primary/5' : 'border-ink-100 opacity-50'
            }`}
            title={badge.description}
          >
            <span className="text-lg" aria-hidden="true">
              {badge.earned ? badge.icon : '🔒'}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold">{badge.name}</p>
              <p className="text-[11px] text-ink-500">
                {badge.earned ? 'Earned' : badge.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default BadgesCard;
