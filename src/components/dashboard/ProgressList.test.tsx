import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import React from 'react';
import ProgressList from './ProgressList';
import type { Enrollment } from '@/types';

const makeEnrollment = (overrides: Partial<Enrollment> = {}): Enrollment =>
  ({
    id: 'enr-1',
    studentId: 'stu-1',
    courseId: 'course-1',
    amountPaid: 0,
    txHash: null,
    status: 'ACTIVE',
    progressPercent: 0,
    completedAt: null,
    enrolledAt: '2026-01-01T00:00:00.000Z',
    lessonProgress: [],
    course: {
      id: 'course-1',
      title: 'Empty Course',
      category: 'Tech',
      thumbnailUrl: null,
      modules: [],
    },
    ...overrides,
  }) as unknown as Enrollment;

describe('ProgressList', () => {
  it('shows 0% (never NaN) for a course with no lessons', () => {
    render(<ProgressList enrollments={[makeEnrollment()]} />);
    expect(screen.getByText('0% complete')).toBeInTheDocument();
    expect(screen.getByText('0 of 0 lectures')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  it('shows 0% when a course with no lessons reports a non-finite progressPercent', () => {
    render(<ProgressList enrollments={[makeEnrollment({ progressPercent: Number.NaN })]} />);
    expect(screen.getByText('0% complete')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });

  it('shows 0% when progressPercent is missing and the course has no lessons', () => {
    render(<ProgressList enrollments={[makeEnrollment({ progressPercent: undefined as unknown as number })]} />);
    expect(screen.getByText('0% complete')).toBeInTheDocument();
    expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
  });
});
