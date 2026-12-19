import type { Course } from '@/types';

/**
 * Returns the instructor's best-performing courses: highest total revenue first,
 * then most enrollments, then title. Courses with no enrollments are excluded so
 * an unsold catalogue doesn't show up as "top performing".
 */
export function getTopPerformingCourses(courses: Course[], limit = 5): Course[] {
  return courses
    .filter((course) => Number(course.totalEnrollments) > 0)
    .sort(
      (a, b) =>
        Number(b.totalRevenue) - Number(a.totalRevenue) ||
        Number(b.totalEnrollments) - Number(a.totalEnrollments) ||
        a.title.localeCompare(b.title),
    )
    .slice(0, Math.max(0, limit));
}
