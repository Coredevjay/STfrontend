import type { Category, Course } from '@/types';

/**
 * Server-side reads used by `generateMetadata` and the sitemap.
 *
 * The browser client in `./client.ts` is axios-based and attaches a localStorage
 * token, neither of which works during SSR. These helpers use plain `fetch` so
 * Next can cache and de-duplicate them across a render pass, and they resolve to
 * null/[] on any failure — metadata must never be the reason a page 500s.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

/** Revalidate window for SEO reads, in seconds. */
const REVALIDATE = 3600;

export async function getCourseForMetadata(id: string): Promise<Course | null> {
  try {
    const res = await fetch(`${API_URL}/courses/${encodeURIComponent(id)}`, {
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return null;
    const body = await res.json();
    return (body?.data as Course) ?? null;
  } catch {
    return null;
  }
}

/** Published courses for the sitemap. Paginated payloads are `data.data` + `data.meta`. */
export async function getCoursesForSitemap(limit = 200): Promise<Course[]> {
  try {
    const courses: Course[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
      const res = await fetch(`${API_URL}/courses?page=${page}&limit=${limit}`, {
        next: { revalidate: REVALIDATE },
      });
      if (!res.ok) return courses;

      const body = await res.json();
      const pageData = body?.data;
      if (!Array.isArray(pageData?.data)) return courses;

      courses.push(...(pageData.data as Course[]));
      totalPages = Number(pageData.meta?.totalPages) || page;
      page += 1;
    }

    return Array.from(new Map(courses.map((course) => [course.id, course])).values());
  } catch {
    return [];
  }
}

/**
 * Certificate verification for the public `/certificates/[id]` page, rendered on the server.
 *
 * Uses plain `fetch` rather than the browser axios client: that client retries and backs off
 * (up to ~7s of sleeps plus a 20s timeout per attempt), which left the verification page stuck
 * loading. Revocation must be current, so the response is never cached. Resolves to null on any
 * failure or timeout so the page can show its "not found" state instead of hanging.
 */
export async function getCertificateVerification(id: string): Promise<any | null> {
  try {
    const res = await fetch(`${API_URL}/certificates/verify/${encodeURIComponent(id)}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const body = await res.json();
    return body?.data ?? null;
  } catch {
    return null;
  }
}

/** Public course categories used to build crawlable filtered course pages. */
export async function getCategoriesForSitemap(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/courses/categories`, {
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return [];

    const body = await res.json();
    return Array.isArray(body?.data) ? (body.data as Category[]) : [];
  } catch {
    return [];
  }
}
