import React from 'react';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { courseGet, enrollmentGet, authState } = vi.hoisted(() => ({
  courseGet: vi.fn(),
  enrollmentGet: vi.fn(),
  authState: { address: null as string | null, isConnected: false },
}));

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'c1' }),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('@/lib/api/services', () => ({
  coursesApi: { get: courseGet },
  enrollmentsApi: { get: enrollmentGet, create: vi.fn() },
}));
vi.mock('@/lib/stellar/contract', () => ({
  enrollInCourse: vi.fn(),
  stellarExplorerTxUrl: vi.fn(),
  TransactionPendingError: class extends Error {},
}));
vi.mock('@/lib/hooks/use-auth-store', () => ({
  useAuthStore: () => authState,
}));

import CourseDetailPage from '../page';

const COURSE = {
  id: 'c1',
  title: 'Soroban Basics',
  description: 'Intro course',
  category: 'Tech',
  level: 'BEGINNER',
  instructorAddress: 'GINSTRUCTOR',
  thumbnailUrl: null,
  price: 1000000,
  totalDuration: 600,
  instructor: { name: 'Ada', stellarAddress: 'GINSTRUCTOR', avatarUrl: null },
  modules: [
    {
      id: 'm1',
      courseId: 'c1',
      title: 'Module 1',
      position: 0,
      lessons: [
        {
          id: 'l1',
          moduleId: 'm1',
          title: 'Lesson 1',
          type: 'VIDEO',
          isFree: true,
          videoDuration: 60,
        },
      ],
    },
  ],
  _count: { enrollments: 0 },
};

describe('CourseDetailPage instructor preview', () => {
  beforeEach(() => {
    courseGet.mockReset().mockResolvedValue(COURSE);
    enrollmentGet.mockReset().mockRejectedValue(new Error('not enrolled'));
    authState.address = null;
    authState.isConnected = false;
  });

  it('shows the preview banner and hides enrollment for the course instructor', async () => {
    authState.address = 'GINSTRUCTOR';
    authState.isConnected = true;

    render(<CourseDetailPage />);

    expect(await screen.findByTestId('instructor-preview-banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to course management/i })).toHaveAttribute(
      'href',
      '/dashboard/instructor/courses',
    );
    expect(screen.queryByRole('button', { name: /enroll for/i })).not.toBeInTheDocument();
  });

  it('shows the enroll button to a signed-in learner who is not the instructor', async () => {
    authState.address = 'GLEARNER';
    authState.isConnected = true;

    render(<CourseDetailPage />);

    expect(await screen.findByRole('button', { name: /enroll for/i })).toBeInTheDocument();
    expect(screen.queryByTestId('instructor-preview-banner')).not.toBeInTheDocument();
  });
});
