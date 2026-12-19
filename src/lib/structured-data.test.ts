import { describe, expect, it } from 'vitest';
import type { Course } from '@/types';
import { buildCourseJsonLd } from './structured-data';
import { absoluteUrl, siteConfig, siteUrl } from './seo';

const baseCourse: Course = {
  id: 'course-1',
  instructorAddress: 'GABC',
  title: 'Introduction to Soroban',
  description: 'Learn smart contracts on Stellar.',
  category: 'Blockchain',
  level: 'Beginner',
  language: 'fr',
  thumbnailUrl: 'https://cdn.example.com/thumb.png',
  previewVideoUrl: null,
  price: 49.99,
  platformFeePercent: 5,
  status: 'ACTIVE',
  totalLessons: 10,
  totalDuration: 7200,
  totalEnrollments: 0,
  totalRevenue: 0,
  txHash: null,
  approvedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z',
  instructor: { name: 'Ada Lovelace', stellarAddress: 'GABC', avatarUrl: null },
  modules: [],
  _count: { enrollments: 0 },
};

const withCourse = (overrides: Partial<Course>) =>
  buildCourseJsonLd({ ...baseCourse, ...overrides });

describe('buildCourseJsonLd', () => {
  describe('required fields', () => {
    it('emits schema.org Course context and type', () => {
      const data = buildCourseJsonLd(baseCourse);

      expect(data['@context']).toBe('https://schema.org');
      expect(data['@type']).toBe('Course');
    });

    it('uses the course title as name and description as description', () => {
      const data = buildCourseJsonLd(baseCourse);

      expect(data.name).toBe('Introduction to Soroban');
      expect(data.description).toBe('Learn smart contracts on Stellar.');
    });

    it('builds a canonical absolute course URL', () => {
      const data = buildCourseJsonLd(baseCourse);

      expect(data.url).toBe(absoluteUrl('/courses/course-1'));
      expect(data.url).toBe(`${siteUrl}/courses/course-1`);
    });

    it('names the platform as the provider organization', () => {
      const data = buildCourseJsonLd(baseCourse);

      expect(data.provider).toEqual({
        '@type': 'Organization',
        name: siteConfig.name,
        url: siteUrl,
      });
    });

    it('falls back to a generated description when the course has none', () => {
      expect(withCourse({ description: null }).description).toBe(
        `Learn Introduction to Soroban on ${siteConfig.name}.`,
      );
      expect(withCourse({ description: '   ' }).description).toBe(
        `Learn Introduction to Soroban on ${siteConfig.name}.`,
      );
    });

    it('trims surrounding whitespace from the description', () => {
      expect(withCourse({ description: '  Padded  ' }).description).toBe('Padded');
    });
  });

  describe('conditional top-level fields', () => {
    it('includes image when a thumbnail exists and omits it otherwise', () => {
      expect(buildCourseJsonLd(baseCourse).image).toBe('https://cdn.example.com/thumb.png');
      expect(withCourse({ thumbnailUrl: null })).not.toHaveProperty('image');
    });

    it('uses the course language for inLanguage and defaults to en', () => {
      expect(buildCourseJsonLd(baseCourse).inLanguage).toBe('fr');
      expect(withCourse({ language: '' }).inLanguage).toBe('en');
    });

    it('includes educationalLevel only when level is set', () => {
      expect(buildCourseJsonLd(baseCourse).educationalLevel).toBe('Beginner');
      expect(withCourse({ level: '' })).not.toHaveProperty('educationalLevel');
    });

    it('includes about from the category only when set', () => {
      expect(buildCourseJsonLd(baseCourse).about).toBe('Blockchain');
      expect(withCourse({ category: '' })).not.toHaveProperty('about');
    });
  });

  describe('instructor', () => {
    it('adds the instructor to the course and to the course instance', () => {
      const data = buildCourseJsonLd(baseCourse);

      expect(data.hasCourseInstance[0].instructor).toEqual({
        '@type': 'Person',
        name: 'Ada Lovelace',
      });
    });

    it('trims the instructor name', () => {
      const data = withCourse({
        instructor: { name: '  Ada  ', stellarAddress: 'GABC', avatarUrl: null },
      });

      expect(data.hasCourseInstance[0].instructor).toEqual({ '@type': 'Person', name: 'Ada' });
    });

    it('omits instructor entirely when the name is missing or blank', () => {
      const missing = withCourse({
        instructor: { name: null, stellarAddress: 'GABC', avatarUrl: null },
      });
      const blank = withCourse({
        instructor: { name: '   ', stellarAddress: 'GABC', avatarUrl: null },
      });

      expect(missing.hasCourseInstance[0]).not.toHaveProperty('instructor');
      expect(blank.hasCourseInstance[0]).not.toHaveProperty('instructor');
    });
  });

  describe('aggregateRating', () => {
    it('is emitted when a rating and at least one review exist', () => {
      const data = withCourse({ rating: 4.5, reviewCount: 12 });

      expect(data.aggregateRating).toEqual({
        '@type': 'AggregateRating',
        ratingValue: 4.5,
        reviewCount: 12,
        bestRating: 5,
        worstRating: 1,
      });
    });

    it('is omitted when there are no reviews, even if a rating is present', () => {
      expect(withCourse({ rating: 4.5, reviewCount: 0 })).not.toHaveProperty('aggregateRating');
    });

    it('is omitted when the rating is absent', () => {
      expect(withCourse({ rating: undefined, reviewCount: 3 })).not.toHaveProperty('aggregateRating');
    });
  });

  describe('course workload', () => {
    it('converts totalDuration seconds to an ISO 8601 minute duration', () => {
      // 7200 seconds = 120 minutes
      const data = buildCourseJsonLd(baseCourse);

      expect(data.hasCourseInstance[0].courseWorkload).toBe('PT120M');
      expect(data.hasCourseInstance[0].courseMode).toBe('Online');
    });

    it('rounds partial minutes to the nearest minute', () => {
      // 90 seconds rounds to 2 minutes
      expect(withCourse({ totalDuration: 90 }).hasCourseInstance[0].courseWorkload).toBe('PT2M');
    });

    it('is omitted when the duration is zero or missing', () => {
      expect(withCourse({ totalDuration: 0 }).hasCourseInstance[0]).not.toHaveProperty(
        'courseWorkload',
      );
      expect(
        withCourse({ totalDuration: undefined as unknown as number }).hasCourseInstance[0],
      ).not.toHaveProperty('courseWorkload');
    });
  });

  describe('offers', () => {
    it('marks a paid course as Paid in USD and in stock', () => {
      const [offer] = buildCourseJsonLd(baseCourse).offers;

      expect(offer).toEqual({
        '@type': 'Offer',
        url: absoluteUrl('/courses/course-1'),
        price: 49.99,
        priceCurrency: 'USD',
        category: 'Paid',
        availability: 'https://schema.org/InStock',
      });
    });

    it('marks a zero-priced course as Free', () => {
      const [offer] = withCourse({ price: 0 }).offers;

      expect(offer.price).toBe(0);
      expect(offer.category).toBe('Free');
    });

    it('treats a missing price as Free with a price of 0', () => {
      const [offer] = withCourse({ price: undefined as unknown as number }).offers;

      expect(offer.price).toBe(0);
      expect(offer.category).toBe('Free');
    });
  });

  it('is JSON-serializable', () => {
    expect(() => JSON.stringify(buildCourseJsonLd(baseCourse))).not.toThrow();
  });
});
