import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Category, Course } from '@/types';

const getCoursesForSitemap = vi.fn();
const getCategoriesForSitemap = vi.fn();

vi.mock('@/lib/api/server', () => ({
  getCoursesForSitemap: () => getCoursesForSitemap(),
  getCategoriesForSitemap: () => getCategoriesForSitemap(),
}));

import sitemap from './sitemap';

const course = (id: string, updatedAt: string) => ({ id, updatedAt }) as Course;

describe('sitemap metadata route', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.com');
    getCoursesForSitemap.mockReset();
    getCategoriesForSitemap.mockReset();
  });

  it('lists static public routes with their configured priority', async () => {
    getCoursesForSitemap.mockResolvedValue([]);
    getCategoriesForSitemap.mockResolvedValue([]);

    const entries = await sitemap();

    expect(entries).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ url: 'https://example.com/', priority: 1 }),
        expect.objectContaining({ url: 'https://example.com/courses', priority: 0.9 }),
      ]),
    );
    expect(entries.every((entry) => entry.url.startsWith('https://example.com/'))).toBe(true);
  });

  it('emits canonical /categories/[slug] URLs matching the category route', async () => {
    getCoursesForSitemap.mockResolvedValue([]);
    getCategoriesForSitemap.mockResolvedValue([
      { name: 'Makeup Artistry', count: 3 },
      { name: 'Baking', count: 1 },
    ] satisfies Category[]);

    const urls = (await sitemap()).map((entry) => entry.url);

    expect(urls).toContain('https://example.com/categories/makeup-artistry');
    expect(urls).toContain('https://example.com/categories/baking');
    expect(urls.some((url) => url.includes('/courses?category='))).toBe(false);
  });

  it('uses each course updatedAt as lastModified and falls back to now when missing', async () => {
    getCoursesForSitemap.mockResolvedValue([
      course('course-1', '2024-05-01T10:00:00.000Z'),
      { id: 'course-2' } as Course,
    ]);
    getCategoriesForSitemap.mockResolvedValue([]);

    const entries = await sitemap();
    const first = entries.find((entry) => entry.url === 'https://example.com/courses/course-1');
    const second = entries.find((entry) => entry.url === 'https://example.com/courses/course-2');

    expect(first?.lastModified).toEqual(new Date('2024-05-01T10:00:00.000Z'));
    expect(first?.priority).toBe(0.8);
    expect(second?.lastModified).toBeInstanceOf(Date);
  });

  it('degrades to static routes when the API returns no courses or categories', async () => {
    getCoursesForSitemap.mockResolvedValue([]);
    getCategoriesForSitemap.mockResolvedValue([]);

    const entries = await sitemap();

    expect(entries.length).toBeGreaterThan(0);
    expect(entries.some((entry) => entry.url.includes('/courses/'))).toBe(false);
  });

  it('never lists disallowed private routes', async () => {
    getCoursesForSitemap.mockResolvedValue([]);
    getCategoriesForSitemap.mockResolvedValue([]);

    const urls = (await sitemap()).map((entry) => new URL(entry.url).pathname);

    for (const blocked of ['/dashboard', '/auth', '/api', '/search', '/checkout']) {
      expect(urls.some((path) => path === blocked || path.startsWith(`${blocked}/`))).toBe(false);
    }
  });
});
