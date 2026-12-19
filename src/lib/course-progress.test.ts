import { describe, expect, it } from 'vitest';
import { flatLessons, getCourseProgress } from './course-progress';
import type { Course, Enrollment } from '@/types';

const lesson = (id: string) => ({ id, moduleId: 'm1', title: id }) as never;

const makeCourse = (lessonIds: string[][]) =>
  ({
    id: 'course-1',
    modules: lessonIds.map((ids, i) => ({
      id: `m${i + 1}`,
      courseId: 'course-1',
      title: `Module ${i + 1}`,
      position: i,
      lessons: ids.map(lesson),
    })),
  }) as unknown as Course;

const makeEnrollment = (completedLessonIds: string[]) =>
  ({
    lessonProgress: completedLessonIds.map((lessonId) => ({ lessonId, completed: true })),
  }) as unknown as Pick<Enrollment, 'lessonProgress'>;

describe('flatLessons', () => {
  it('returns lessons from all modules in order', () => {
    const course = makeCourse([['a', 'b'], ['c']]);
    expect(flatLessons(course).map((l) => l.id)).toEqual(['a', 'b', 'c']);
  });

  it('returns an empty array when the course has no modules', () => {
    expect(flatLessons({ modules: undefined } as unknown as Course)).toEqual([]);
  });
});

describe('getCourseProgress', () => {
  it('returns zeros when there is no course', () => {
    expect(getCourseProgress(null, makeEnrollment(['a']))).toEqual({ completed: 0, total: 0, percent: 0 });
  });

  it('returns 0% (never NaN) for a course with no lessons', () => {
    expect(getCourseProgress(makeCourse([]), makeEnrollment([]))).toEqual({ completed: 0, total: 0, percent: 0 });
  });

  it('computes the rounded percentage of completed course lessons', () => {
    const course = makeCourse([['a', 'b'], ['c']]);
    expect(getCourseProgress(course, makeEnrollment(['a']))).toEqual({ completed: 1, total: 3, percent: 33 });
    expect(getCourseProgress(course, makeEnrollment(['a', 'b']))).toEqual({ completed: 2, total: 3, percent: 67 });
  });

  it('ignores completed records for lessons that are not in the course', () => {
    const course = makeCourse([['a', 'b']]);
    const result = getCourseProgress(course, makeEnrollment(['a', 'removed-1', 'removed-2']));
    expect(result).toEqual({ completed: 1, total: 2, percent: 50 });
    expect(result.percent).toBeLessThanOrEqual(100);
  });

  it('does not count incomplete lesson records', () => {
    const course = makeCourse([['a', 'b']]);
    const enrollment = {
      lessonProgress: [{ lessonId: 'a', completed: false }],
    } as unknown as Pick<Enrollment, 'lessonProgress'>;
    expect(getCourseProgress(course, enrollment)).toEqual({ completed: 0, total: 2, percent: 0 });
  });

  it('handles a missing lessonProgress list', () => {
    const course = makeCourse([['a']]);
    expect(getCourseProgress(course, {} as Pick<Enrollment, 'lessonProgress'>)).toEqual({
      completed: 0,
      total: 1,
      percent: 0,
    });
  });
});
