'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { useEnrollmentStatus } from '@/lib/hooks/use-course-detail';
import { useCourseReviews, useSubmitReview } from '@/lib/hooks/use-course-reviews';
import { useToast } from '@/lib/hooks/use-toast';

const ReviewSection = dynamic(
  () =>
    import('@/components/Reviews/ReviewSection').then(
      (module) => module.ReviewSection,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="h-64 animate-pulse rounded-3xl border border-ink-100 bg-white"
        aria-label="Loading course reviews"
      />
    ),
  },
);

interface LazyCourseSectionProps {
  courseId: string;
  courseName: string;
  reservedHeight?: number;
}

/**
 * Fetches reviews and the viewer's enrollment, then renders ReviewSection.
 * Rendered only after the lazy-load sentinel is visible, so no requests
 * fire until the reviews are on screen.
 */
function CourseReviews({ courseId, courseName }: { courseId: string; courseName: string }) {
  const toast = useToast();
  const { data: reviews = [] } = useCourseReviews(courseId);
  const { data: isEnrolled = false } = useEnrollmentStatus(courseId);
  const submitReview = useSubmitReview(courseId);

  const averageRating =
    reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  const own = reviews.find((r) => r.isViewerAuthor);
  const existingReview = own
    ? {
        rating: own.rating,
        text: own.text,
        authorName: own.authorName,
        date: own.createdAt,
      }
    : undefined;

  async function handleSubmit(rating: number, text: string) {
    try {
      await submitReview.mutateAsync({ rating, text });
    } catch (e: unknown) {
      const description =
        (e as { response?: { data?: { message?: string } }; message?: string })?.response?.data
          ?.message ?? (e as Error)?.message ?? 'Please try again.';
      toast.error({ title: 'Could not save your review', description });
    }
  }

  return (
    <ReviewSection
      courseId={courseId}
      courseName={courseName}
      reviews={reviews}
      averageRating={averageRating}
      canReview={isEnrolled}
      existingReview={existingReview}
      onSubmitReview={handleSubmit}
    />
  );
}

export default function LazyCourseSection({
  courseId,
  courseName,
  reservedHeight = 256,
}: LazyCourseSectionProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    if (!('IntersectionObserver' in window)) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={sentinelRef}>
      {visible ? (
        <CourseReviews courseId={courseId} courseName={courseName} />
      ) : (
        <div
          style={{ minHeight: reservedHeight }}
          className="rounded-3xl border border-ink-100 bg-white"
          aria-label="Course reviews"
        />
      )}
    </div>
  );
}
