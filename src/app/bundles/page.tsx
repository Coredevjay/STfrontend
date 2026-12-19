'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { bundlesApi } from '@/lib/api/services';
import type { Bundle } from '@/types';

export default function BundlesPage() {
  const [bundles, setBundles] = useState<Bundle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    bundlesApi
      .list()
      .then((data) => {
        if (!cancelled) setBundles(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message ?? 'Failed to load bundles');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <header>
        <h1 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Course bundles</h1>
        <p className="mt-2 text-sm text-ink-500">
          Save more by learning several related courses together.
        </p>
      </header>

      {loading && (
        <div className="flex items-center justify-center min-h-[30vh]">
          <span className="h-2.5 w-2.5 rounded-full bg-sorobanlard-primary animate-pulse" />
          <span className="ml-3 text-sm text-ink-500">Loading bundles…</span>
        </div>
      )}

      {!loading && error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && bundles.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-lg font-semibold text-ink-900">No bundles yet</p>
          <p className="mt-1 text-sm text-ink-500">Check back soon for discounted course packages.</p>
          <Link href="/courses" className="btn-primary mt-6 inline-flex">
            Browse courses
          </Link>
        </div>
      )}

      {!loading && !error && bundles.length > 0 && (
        <section aria-label="Bundles">
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bundles.map((bundle) => (
              <li key={bundle.id}>
                <BundleCard bundle={bundle} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}

function BundleCard({ bundle }: { bundle: Bundle }) {
  const savings = bundle.totalValue - bundle.bundlePrice;
  const savingsPct = bundle.totalValue > 0 ? Math.round((savings / bundle.totalValue) * 100) : 0;
  const courseCount = bundle.courses?.length ?? 0;

  return (
    <Link
      href={`/bundles/${bundle.slug}`}
      className="group flex h-full flex-col gap-3 rounded-2xl border border-ink-100 bg-white p-5 shadow-sm transition hover:border-sorobanlard-primary hover:shadow-md"
    >
      {bundle.thumbnailUrl && (
        <img src={bundle.thumbnailUrl} alt="" className="h-36 w-full rounded-xl object-cover" />
      )}
      <h2 className="text-base font-semibold text-ink-900 group-hover:text-sorobanlard-primary">
        {bundle.title}
      </h2>
      {bundle.description && (
        <p className="text-sm text-ink-500 line-clamp-2">{bundle.description}</p>
      )}
      <p className="mt-auto text-xs text-ink-400">
        {courseCount} course{courseCount !== 1 ? 's' : ''}
      </p>
      <div className="flex items-center gap-2">
        <span className="text-sm font-bold text-ink-900">
          {bundle.bundlePrice.toLocaleString('en-US', { minimumFractionDigits: 2 })} USDC
        </span>
        {savingsPct > 0 && (
          <span className="rounded-full bg-saffron-100 px-2 py-0.5 text-[10px] font-semibold text-saffron-700">
            -{savingsPct}%
          </span>
        )}
      </div>
    </Link>
  );
}
