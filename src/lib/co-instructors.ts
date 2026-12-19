import type { Course, CourseCoInstructor } from '@/types';

type InstructorFields = Pick<Course, 'instructorAddress' | 'instructor' | 'coInstructors'>;

/**
 * All instructors of a course: the primary instructor first, then co-instructors.
 * Duplicate addresses are dropped so a co-instructor who is also the primary is listed once.
 */
export function getCourseInstructors(course: InstructorFields): CourseCoInstructor[] {
  const primary: CourseCoInstructor = {
    stellarAddress: course.instructor?.stellarAddress || course.instructorAddress,
    name: course.instructor?.name ?? null,
    avatarUrl: course.instructor?.avatarUrl ?? null,
  };

  const seen = new Set<string>([primary.stellarAddress]);
  const instructors = [primary];
  for (const co of course.coInstructors ?? []) {
    if (seen.has(co.stellarAddress)) continue;
    seen.add(co.stellarAddress);
    instructors.push(co);
  }
  return instructors;
}

/** True when `address` is the primary instructor or one of the co-instructors. */
export function isCourseInstructor(course: InstructorFields, address: string | null | undefined): boolean {
  if (!address) return false;
  return getCourseInstructors(course).some((i) => i.stellarAddress === address);
}

/** Human-readable list of instructor names: "A", "A and B", "A, B and C". */
export function formatInstructorNames(names: string[]): string {
  if (names.length <= 1) return names[0] ?? '';
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** Display label for a course's instructors, e.g. "Ada and Chidi". */
export function getCourseInstructorLabel(course: InstructorFields, fallback = 'Instructor'): string {
  const names = getCourseInstructors(course).map((i) => i.name || fallback);
  return formatInstructorNames(names) || fallback;
}
