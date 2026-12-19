import { describe, expect, it } from 'vitest';
import { recommendCourses } from './recommendations';
import type { Course, Enrollment } from '@/types';

const makeCourse = (overrides: Partial<Course> & { id: string }): Course =>
  ({
    title: overrides.id,
    category: 'Programming',
    level: 'BEGINNER',
    language: 'en',
    rating: 0,
    totalEnrollments: 0,
    ...overrides,
  }) as Course;

const makeEnrollment = (course: Course): Enrollment =>
  ({
    id: `e-${course.id}`,
    courseId: course.id,
    course,
    progressPercent: 0,
  }) as Enrollment;

describe('recommendCourses', () => {
  const enrolled = makeCourse({ id: 'enrolled', category: 'Design', level: 'ADVANCED', language: 'fr' });

  it('excludes courses the student is already enrolled in', () => {
    const result = recommendCourses([enrolled, makeCourse({ id: 'other' })], [makeEnrollment(enrolled)]);
    expect(result.map((c) => c.id)).toEqual(['other']);
  });

  it('ranks courses in an enrolled category above unrelated ones', () => {
    const unrelated = makeCourse({ id: 'unrelated', category: 'Music', rating: 5, totalEnrollments: 999 });
    const sameCategory = makeCourse({ id: 'same-category', category: 'Design' });

    const result = recommendCourses([unrelated, sameCategory], [makeEnrollment(enrolled)]);
    expect(result.map((c) => c.id)).toEqual(['same-category', 'unrelated']);
  });

  it('uses level and language as secondary signals', () => {
    const sameLevel = makeCourse({ id: 'same-level', category: 'X', level: 'ADVANCED' });
    const sameLanguage = makeCourse({ id: 'same-language', category: 'X', language: 'fr' });

    const result = recommendCourses([sameLanguage, sameLevel], [makeEnrollment(enrolled)]);
    expect(result.map((c) => c.id)).toEqual(['same-level', 'same-language']);
  });

  it('breaks score ties by rating, then total enrollments', () => {
    const lowRated = makeCourse({ id: 'low', category: 'Design', rating: 3, totalEnrollments: 500 });
    const highRated = makeCourse({ id: 'high', category: 'Design', rating: 5, totalEnrollments: 10 });
    const sameRatingMorePopular = makeCourse({ id: 'popular', category: 'Design', rating: 5, totalEnrollments: 50 });

    const result = recommendCourses([lowRated, highRated, sameRatingMorePopular], [makeEnrollment(enrolled)]);
    expect(result.map((c) => c.id)).toEqual(['popular', 'high', 'low']);
  });

  it('falls back to the most popular courses when the student has no enrollments', () => {
    const candidates = [
      makeCourse({ id: 'a', rating: 4, totalEnrollments: 1 }),
      makeCourse({ id: 'b', rating: 5, totalEnrollments: 1 }),
      makeCourse({ id: 'c', rating: 4, totalEnrollments: 100 }),
    ];

    expect(recommendCourses(candidates, []).map((c) => c.id)).toEqual(['b', 'c', 'a']);
  });

  it('respects the limit and defaults to 6', () => {
    const candidates = Array.from({ length: 10 }, (_, i) => makeCourse({ id: `c${i}` }));

    expect(recommendCourses(candidates, [])).toHaveLength(6);
    expect(recommendCourses(candidates, [], { limit: 2 })).toHaveLength(2);
    expect(recommendCourses(candidates, [], { limit: 0 })).toHaveLength(0);
  });

  it('does not mutate the candidate array', () => {
    const candidates = [makeCourse({ id: 'a', rating: 1 }), makeCourse({ id: 'b', rating: 5 })];
    const snapshot = candidates.map((c) => c.id);

    recommendCourses(candidates, []);
    expect(candidates.map((c) => c.id)).toEqual(snapshot);
  });
});
