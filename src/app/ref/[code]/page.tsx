'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { storeReferralCode } from '@/lib/referral';

export default function ReferralLandingPage() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();

  useEffect(() => {
    storeReferralCode(code);
    router.replace('/courses');
  }, [code, router]);

  return (
    <div className="flex justify-center py-16">
      <Loader2 className="w-6 h-6 text-saffron-500 animate-spin" aria-label="Loading" />
    </div>
  );
}
