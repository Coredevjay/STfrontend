import type { Course, Enrollment, Lesson } from '@/types';

/** All lessons of a course in module order. */
export function flatLessons(course: Pick<Course, 'modules'>): Lesson[] {
  return course.modules?.flatMap((module) => module.lessons ?? []) ?? [];
}

/**
 * Course progress counted against the course's own lessons only. Completed
 * lesson records that no longer belong to the course are ignored, so the
 * result can never exceed 100%.
 */
export function getCourseProgress(
  course: Course | null | undefined,
  enrollment: Pick<Enrollment, 'lessonProgress'> | null | undefined,
): { completed: number; total: number; percent: number } {
  if (!course) return { completed: 0, total: 0, percent: 0 };

  const lessons = flatLessons(course);
  const completedIds = new Set(
    enrollment?.lessonProgress?.filter((progress) => progress.completed).map((progress) => progress.lessonId),
  );
  const completed = lessons.filter((lesson) => completedIds.has(lesson.id)).length;
  const total = lessons.length;

  return {
    completed,
    total,
    percent: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}
