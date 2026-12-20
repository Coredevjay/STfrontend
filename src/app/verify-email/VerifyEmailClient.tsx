'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { authApi } from '@/lib/api/services';

type Status = 'verifying' | 'verified' | 'failed';

export default function VerifyEmailClient({ token }: { token?: string }) {
  const [status, setStatus] = useState<Status>(token ? 'verifying' : 'failed');
  // Verification tokens are single-use; guard against React Strict Mode's double effect run.
  const requested = useRef(false);

  useEffect(() => {
    if (!token || requested.current) return;
    requested.current = true;
    authApi
      .verifyEmail(token)
      .then(() => setStatus('verified'))
      .catch(() => setStatus('failed'));
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#EEEDFE] p-6">
      <div role="status" className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-lg">
        {status === 'verifying' && (
          <>
            <h1 className="mb-2 text-2xl font-bold text-[#26215C]">Verifying your email...</h1>
            <p className="text-sm text-[#554F99]">This only takes a moment.</p>
          </>
        )}
        {status === 'verified' && (
          <>
            <h1 className="mb-2 text-2xl font-bold text-[#26215C]">Email verified</h1>
            <p className="mb-6 text-sm text-[#554F99]">Your account is active. You can now log in.</p>
            <Link
              href="/login"
              className="inline-block rounded-xl bg-[#7F77DD] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#3C3489]"
            >
              Go to login
            </Link>
          </>
        )}
        {status === 'failed' && (
          <>
            <h1 className="mb-2 text-2xl font-bold text-[#26215C]">Verification failed</h1>
            <p className="mb-6 text-sm text-[#554F99]">
              This link is invalid or has expired. Sign up again to get a new verification link.
            </p>
            <Link href="/signup" className="font-semibold text-[#3C3489] hover:underline">
              Back to sign up
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
