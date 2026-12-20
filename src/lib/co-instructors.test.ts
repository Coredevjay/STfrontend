import { describe, expect, it } from 'vitest';
import type { Course } from '@/types';
import {
  formatInstructorNames,
  getCourseInstructorLabel,
  getCourseInstructors,
  isCourseInstructor,
} from './co-instructors';

const base = {
  instructorAddress: 'GPRIMARY',
  instructor: { name: 'Ada', stellarAddress: 'GPRIMARY', avatarUrl: null },
} as Pick<Course, 'instructorAddress' | 'instructor' | 'coInstructors'>;

const co = (stellarAddress: string, name: string | null = null) => ({
  stellarAddress,
  name,
  avatarUrl: null,
});

describe('getCourseInstructors', () => {
  it('returns only the primary instructor when there are no co-instructors', () => {
    expect(getCourseInstructors(base)).toEqual([
      { stellarAddress: 'GPRIMARY', name: 'Ada', avatarUrl: null },
    ]);
  });

  it('lists the primary instructor first, then co-instructors in order', () => {
    const course = { ...base, coInstructors: [co('GB', 'Bola'), co('GC', 'Chidi')] };
    expect(getCourseInstructors(course).map((i) => i.stellarAddress)).toEqual([
      'GPRIMARY',
      'GB',
      'GC',
    ]);
  });

  it('drops a co-instructor who duplicates the primary instructor', () => {
    const course = { ...base, coInstructors: [co('GPRIMARY', 'Ada'), co('GB', 'Bola')] };
    expect(getCourseInstructors(course).map((i) => i.stellarAddress)).toEqual(['GPRIMARY', 'GB']);
  });

  it('falls back to instructorAddress when the nested instructor is missing', () => {
    const course = { instructorAddress: 'GX', instructor: undefined, coInstructors: [] } as any;
    expect(getCourseInstructors(course)).toEqual([{ stellarAddress: 'GX', name: null, avatarUrl: null }]);
  });
});

describe('isCourseInstructor', () => {
  const course = { ...base, coInstructors: [co('GB', 'Bola')] };

  it('is true for the primary instructor and for co-instructors', () => {
    expect(isCourseInstructor(course, 'GPRIMARY')).toBe(true);
    expect(isCourseInstructor(course, 'GB')).toBe(true);
  });

  it('is false for students, unknown addresses, and missing addresses', () => {
    expect(isCourseInstructor(course, 'GSTUDENT')).toBe(false);
    expect(isCourseInstructor(course, null)).toBe(false);
    expect(isCourseInstructor(course, undefined)).toBe(false);
    expect(isCourseInstructor(course, '')).toBe(false);
  });
});

describe('formatInstructorNames', () => {
  it('joins names in natural English', () => {
    expect(formatInstructorNames([])).toBe('');
    expect(formatInstructorNames(['Ada'])).toBe('Ada');
    expect(formatInstructorNames(['Ada', 'Bola'])).toBe('Ada and Bola');
    expect(formatInstructorNames(['Ada', 'Bola', 'Chidi'])).toBe('Ada, Bola and Chidi');
  });
});

describe('getCourseInstructorLabel', () => {
  it('lists every instructor by name', () => {
    const course = { ...base, coInstructors: [co('GB', 'Bola')] };
    expect(getCourseInstructorLabel(course)).toBe('Ada and Bola');
  });

  it('uses the fallback for instructors without a name', () => {
    const course = { ...base, instructor: { name: null, stellarAddress: 'GPRIMARY', avatarUrl: null } } as any;
    expect(getCourseInstructorLabel(course)).toBe('Instructor');
    expect(getCourseInstructorLabel(course, 'SorobanLard Instructor')).toBe('SorobanLard Instructor');
  });
});
