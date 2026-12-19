'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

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
        <ReviewSection
          courseId={courseId}
          courseName={courseName}
          reviews={[]}
          averageRating={0}
          canReview={false}
        />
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
