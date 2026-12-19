import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LazyCourseSection from './LazyCourseSection';

vi.mock('next/dynamic', () => ({
  default: () => function MockReviewSection() {
    return <section aria-label="Course reviews loaded">Reviews</section>;
  },
}));

describe('LazyCourseSection', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  it('keeps a reserved placeholder before the section becomes visible', () => {
    render(
      <LazyCourseSection
        courseId="course-42"
        courseName="Advanced Tailoring"
      />,
    );
    expect(screen.getByLabelText('Course reviews')).toBeInTheDocument();
  });

  it('loads the section when its sentinel is observed', () => {
    let callback!: IntersectionObserverCallback;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(fn: IntersectionObserverCallback) {
          callback = fn;
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );

    render(
      <LazyCourseSection
        courseId="course-42"
        courseName="Advanced Tailoring"
      />,
    );

    act(() => {
      callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });
    expect(screen.getByText('Reviews')).toBeInTheDocument();
  });
});
