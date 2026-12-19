import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import type { Course } from '@/types';
import { TopPerformingCourses } from '../TopPerformingCourses';

const course = (id: string, title: string, totalRevenue: number, totalEnrollments: number) =>
  ({ id, title, totalRevenue, totalEnrollments }) as unknown as Course;

describe('TopPerformingCourses', () => {
  it('shows an empty state when no course has enrollments', () => {
    render(<TopPerformingCourses courses={[course('a', 'Unsold', 0, 0)]} />);
    expect(screen.getByText(/will appear here, ranked by revenue/i)).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('lists courses in revenue order with enrollments and revenue', () => {
    render(
      <TopPerformingCourses
        courses={[
          course('a', 'Rust Basics', 120, 4),
          course('b', 'Soroban Deep Dive', 900, 18),
        ]}
      />,
    );

    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Soroban Deep Dive');
    expect(items[0]).toHaveTextContent('18 enrolled');
    expect(items[0]).toHaveTextContent('$900.00');
    expect(items[1]).toHaveTextContent('Rust Basics');
    expect(items[1]).toHaveTextContent('$120.00');
  });

  it('links each course to its dashboard page', () => {
    render(<TopPerformingCourses courses={[course('abc', 'Intro', 10, 1)]} />);
    expect(screen.getByRole('link', { name: 'Intro' })).toHaveAttribute(
      'href',
      '/dashboard/courses/abc',
    );
  });
});
