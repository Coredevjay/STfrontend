'use client';

import Link from 'next/link';
import { Award, BookOpen } from 'lucide-react';
import type { Course } from '@/types';
import { formatUsdc } from '@/lib/utils';
import { getTopPerformingCourses } from '@/lib/utils/top-courses';

interface TopPerformingCoursesProps {
  courses: Course[];
  limit?: number;
}

export function TopPerformingCourses({ courses, limit = 5 }: TopPerformingCoursesProps) {
  const top = getTopPerformingCourses(courses, limit);

  return (
    <div className="card p-6">
      <h2 className="font-display text-lg font-semibold text-ink-900 flex items-center gap-2 mb-4">
        <Award className="w-5 h-5 text-sorobanlard-primary" />
        Top performing courses
      </h2>

      {top.length === 0 ? (
        <p className="text-sm text-ink-500">
          Courses with enrollments will appear here, ranked by revenue.
        </p>
      ) : (
        <ol className="divide-y divide-ink-100">
          {top.map((course, index) => (
            <li key={course.id} className="flex items-center gap-3 py-3">
              <span className="w-6 text-sm font-semibold text-ink-400">{index + 1}</span>
              <BookOpen className="w-4 h-4 text-saffron-600 flex-shrink-0" />
              <Link
                href={`/dashboard/courses/${course.id}`}
                className="flex-1 min-w-0 truncate text-sm font-medium text-ink-900 hover:underline"
              >
                {course.title}
              </Link>
              <span className="text-xs text-ink-500 whitespace-nowrap">
                {Number(course.totalEnrollments)} enrolled
              </span>
              <span className="text-sm font-semibold text-ink-900 whitespace-nowrap">
                {formatUsdc(course.totalRevenue)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
