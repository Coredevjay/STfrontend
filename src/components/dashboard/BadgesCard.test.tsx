import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { BadgesCard, getBadges } from './BadgesCard';

const STORAGE_KEY = 'sorobanlard-streak-data';

const earnedIds = (stats: Parameters<typeof getBadges>[0]) =>
  getBadges(stats)
    .filter((b) => b.earned)
    .map((b) => b.id);

describe('getBadges', () => {
  it('awards nothing with no activity', () => {
    expect(earnedIds({ longestStreak: 0, activityDays: [] })).toEqual([]);
  });

  it('awards First Step after any activity day', () => {
    expect(earnedIds({ longestStreak: 1, activityDays: ['2026-12-18'] })).toEqual(['first-step']);
  });

  it('awards streak badges at their thresholds', () => {
    const days = ['2026-12-18'];
    expect(earnedIds({ longestStreak: 2, activityDays: days })).toEqual(['first-step']);
    expect(earnedIds({ longestStreak: 3, activityDays: days })).toEqual(['first-step', 'streak-3']);
    expect(earnedIds({ longestStreak: 7, activityDays: days })).toEqual([
      'first-step',
      'streak-3',
      'streak-7',
    ]);
    expect(earnedIds({ longestStreak: 30, activityDays: days })).toEqual([
      'first-step',
      'streak-3',
      'streak-7',
      'streak-30',
    ]);
  });
});

describe('BadgesCard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows all badges as locked for a new learner', async () => {
    render(<BadgesCard />);

    expect(await screen.findByText('0 / 4 earned')).toBeInTheDocument();
    expect(screen.getByTestId('badge-first-step')).toHaveAttribute('data-earned', 'false');
  });

  it('marks badges earned from stored streak data', async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        currentStreak: 3,
        longestStreak: 3,
        lastActiveDate: '2026-12-18',
        activityDays: ['2026-12-16', '2026-12-17', '2026-12-18'],
      }),
    );

    render(<BadgesCard />);

    expect(await screen.findByText('2 / 4 earned')).toBeInTheDocument();
    expect(screen.getByTestId('badge-first-step')).toHaveAttribute('data-earned', 'true');
    expect(screen.getByTestId('badge-streak-3')).toHaveAttribute('data-earned', 'true');
    expect(screen.getByTestId('badge-streak-7')).toHaveAttribute('data-earned', 'false');
  });
});
