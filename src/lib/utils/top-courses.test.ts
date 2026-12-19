import { describe, it, expect } from 'vitest';
import type { Course } from '@/types';
import { getTopPerformingCourses } from './top-courses';

const course = (id: string, totalRevenue: number, totalEnrollments: number, title = id) =>
  ({ id, title, totalRevenue, totalEnrollments }) as unknown as Course;

describe('getTopPerformingCourses', () => {
  it('ranks courses by revenue, highest first', () => {
    const result = getTopPerformingCourses([
      course('a', 10, 1),
      course('b', 300, 3),
      course('c', 50, 5),
    ]);
    expect(result.map((c) => c.id)).toEqual(['b', 'c', 'a']);
  });

  it('breaks revenue ties by enrollments, then title', () => {
    const result = getTopPerformingCourses([
      course('x', 100, 2, 'Zeta'),
      course('y', 100, 4, 'Alpha'),
      course('z', 100, 2, 'Beta'),
    ]);
    expect(result.map((c) => c.id)).toEqual(['y', 'z', 'x']);
  });

  it('excludes courses with no enrollments', () => {
    const result = getTopPerformingCourses([course('a', 0, 0), course('b', 5, 1)]);
    expect(result.map((c) => c.id)).toEqual(['b']);
  });

  it('limits the result to the requested count (default 5)', () => {
    const many = Array.from({ length: 8 }, (_, i) => course(`c${i}`, i + 1, 1));
    expect(getTopPerformingCourses(many)).toHaveLength(5);
    expect(getTopPerformingCourses(many, 2)).toHaveLength(2);
  });

  it('does not mutate the input array', () => {
    const input = [course('a', 1, 1), course('b', 9, 1)];
    getTopPerformingCourses(input);
    expect(input.map((c) => c.id)).toEqual(['a', 'b']);
  });

  it('handles numeric strings from the API', () => {
    const result = getTopPerformingCourses([
      course('a', '20' as unknown as number, '1' as unknown as number),
      course('b', '150' as unknown as number, '2' as unknown as number),
    ]);
    expect(result.map((c) => c.id)).toEqual(['b', 'a']);
  });
});
