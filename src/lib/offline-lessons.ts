import type { Course, Enrollment } from '@/types';

export const OFFLINE_COURSES_KEY = 'sorobanlard_offline_courses';

export interface OfflineCourseSnapshot {
  course: Course;
  enrollment: Enrollment;
  savedAt: string;
}

type OfflineCourseStore = Record<string, OfflineCourseSnapshot>;

function readStore(): OfflineCourseStore {
  if (typeof window === 'undefined') return {};
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(OFFLINE_COURSES_KEY) ?? '{}');
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? (parsed as OfflineCourseStore)
      : {};
  } catch {
    return {};
  }
}

function writeStore(store: OfflineCourseStore): boolean {
  try {
    localStorage.setItem(OFFLINE_COURSES_KEY, JSON.stringify(store));
    return true;
  } catch {
    // Storage may be full or disabled; the course simply stays online-only.
    return false;
  }
}

export function getOfflineCourse(courseId: string): OfflineCourseSnapshot | null {
  return readStore()[courseId] ?? null;
}

export function isCourseDownloaded(courseId: string): boolean {
  return getOfflineCourse(courseId) !== null;
}

/** Stores a course and the learner's enrollment so lessons can be opened offline. */
export function saveOfflineCourse(courseId: string, course: Course, enrollment: Enrollment): boolean {
  return writeStore({
    ...readStore(),
    [courseId]: { course, enrollment, savedAt: new Date().toISOString() },
  });
}

export function removeOfflineCourse(courseId: string): void {
  const store = readStore();
  delete store[courseId];
  writeStore(store);
}
