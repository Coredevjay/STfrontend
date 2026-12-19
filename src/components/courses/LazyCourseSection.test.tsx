import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LazyCourseSection from './LazyCourseSection';

const hoisted = vi.hoisted(() => ({
  reviewSectionProps: {} as Record<string, unknown>,
  reviewsResult: { data: [] as unknown[] },
  enrolledResult: { data: false },
  submitMutateAsync: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('next/dynamic', () => ({
  default: () =>
    function MockReviewSection(props: Record<string, unknown>) {
      hoisted.reviewSectionProps = props;
      return <section aria-label="Course reviews loaded">Reviews</section>;
    },
}));

vi.mock('@/lib/hooks/use-course-reviews', () => ({
  useCourseReviews: () => hoisted.reviewsResult,
  useSubmitReview: () => ({ mutateAsync: hoisted.submitMutateAsync }),
}));

vi.mock('@/lib/hooks/use-course-detail', () => ({
  useEnrollmentStatus: () => hoisted.enrolledResult,
}));

vi.mock('@/lib/hooks/use-toast', () => ({
  useToast: () => ({ error: hoisted.toastError, success: vi.fn() }),
}));

describe('LazyCourseSection reviews wiring', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hoisted.reviewsResult = { data: [] };
    hoisted.enrolledResult = { data: false };
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(fn: IntersectionObserverCallback) {
          queueMicrotask(() => fn([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
        }
        observe = vi.fn();
        disconnect = vi.fn();
      },
    );
  });

  it('passes fetched reviews, average rating and enrollment to ReviewSection', async () => {
    hoisted.reviewsResult = {
      data: [
        { id: 'r1', rating: 4, text: 'Good', authorName: 'Ada', createdAt: '2026-01-01T00:00:00Z', isViewerAuthor: false },
        { id: 'r2', rating: 2, text: 'Meh', authorName: 'Me', createdAt: '2026-01-02T00:00:00Z', isViewerAuthor: true },
      ],
    };
    hoisted.enrolledResult = { data: true };

    render(<LazyCourseSection courseId="course-42" courseName="Advanced Tailoring" />);
    await screen.findByLabelText('Course reviews loaded');

    expect(hoisted.reviewSectionProps).toMatchObject({
      reviews: hoisted.reviewsResult.data,
      averageRating: 3,
      canReview: true,
      existingReview: { rating: 2, text: 'Meh', authorName: 'Me', date: '2026-01-02T00:00:00Z' },
    });
  });

  it('does not offer a review form to non-enrolled viewers', async () => {
    render(<LazyCourseSection courseId="course-42" courseName="Advanced Tailoring" />);
    await screen.findByLabelText('Course reviews loaded');

    expect(hoisted.reviewSectionProps).toMatchObject({ canReview: false, averageRating: 0 });
    expect(hoisted.reviewSectionProps.existingReview).toBeUndefined();
  });

  it('submits through the mutation and surfaces failures as a toast', async () => {
    hoisted.submitMutateAsync.mockRejectedValueOnce(new Error('boom'));
    render(<LazyCourseSection courseId="course-42" courseName="Advanced Tailoring" />);
    await screen.findByLabelText('Course reviews loaded');

    const onSubmit = hoisted.reviewSectionProps.onSubmitReview as (r: number, t: string) => Promise<void>;
    await act(() => onSubmit(5, 'Great'));

    expect(hoisted.submitMutateAsync).toHaveBeenCalledWith({ rating: 5, text: 'Great' });
    expect(hoisted.toastError).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Could not save your review', description: 'boom' }),
    );
  });
});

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
