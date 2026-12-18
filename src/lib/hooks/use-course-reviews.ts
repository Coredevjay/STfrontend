'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { reviewsApi } from '@/lib/api/services';

/**
 * Query key for a course's reviews. Shared by the query and the
 * invalidation in useSubmitReview so they stay in step.
 */
export const courseReviewsQueryKey = (courseId: string) =>
  ['courses', courseId, 'reviews'] as const;

/**
 * Hook to fetch all reviews for a course
 * Stale time: 2 minutes
 */
export const useCourseReviews = (courseId?: string) => {
  return useQuery({
    queryKey: courseReviewsQueryKey(courseId!),
    queryFn: () => reviewsApi.listByCourse(courseId!),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    enabled: !!courseId,
  });
};

/**
 * Mutation hook to create or update the viewer's review of a course.
 * Refetches the course's review list on success.
 */
export const useSubmitReview = (courseId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: { rating: number; text: string }) =>
      reviewsApi.submit(courseId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: courseReviewsQueryKey(courseId) });
    },
  });
};
