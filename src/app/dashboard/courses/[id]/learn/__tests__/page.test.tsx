import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { courseGet, enrollmentGet } = vi.hoisted(() => ({
  courseGet: vi.fn(),
  enrollmentGet: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useParams: () => ({ id: 'c1' }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/dashboard/courses/c1/learn',
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));
vi.mock('@/lib/api/services', () => ({
  coursesApi: { get: courseGet },
  enrollmentsApi: { get: enrollmentGet },
  lessonsApi: { markComplete: vi.fn() },
}));
// The real player is client-only and heavy; a stub that forwards the ref to a
// <video> element is enough to check that the notes panel gets the video.
vi.mock('@/components/learn/VideoPlayer', () => ({
  VideoPlayer: React.forwardRef<HTMLVideoElement, Record<string, unknown>>(
    function VideoPlayerStub(_props, ref) {
      return <video ref={ref} data-testid="video" />;
    },
  ),
}));
vi.mock('@/components/learn/CourseCompletionModal', () => ({ default: () => null }));
vi.mock('@/components/learn/AutoplayCountdown', () => ({ AutoplayCountdown: () => null }));
vi.mock('@/components/learn/QuizComponent', () => ({ QuizComponent: () => null }));

import LearnPage from '../page';

const COURSE = {
  id: 'c1',
  title: 'Soroban Basics',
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
          videoUrl: 'https://cdn.example.test/l1.mp4',
          isFree: true,
          videoDuration: 60,
        },
      ],
    },
  ],
};

const ENROLLMENT = { id: 'e1', lessonProgress: [] };

describe('Learn page notes tab', () => {
  beforeEach(() => {
    localStorage.clear();
    courseGet.mockResolvedValue(COURSE);
    enrollmentGet.mockResolvedValue(ENROLLMENT);
  });

  it('saves a note against the active lesson from the Notes tab', async () => {
    const user = userEvent.setup();
    render(<LearnPage />);

    await screen.findByRole('heading', { name: 'Lesson 1' });
    await user.click(screen.getByRole('button', { name: 'Notes' }));

    fireEvent.change(screen.getByPlaceholderText(/Write a note/), {
      target: { value: 'Remember the storage model' },
    });
    await user.click(screen.getByRole('button', { name: /Save note/ }));

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem('sorobanlard_notes_c1_l1') ?? '[]');
      expect(stored).toHaveLength(1);
      expect(stored[0].text).toBe('Remember the storage model');
    });
  });
});
