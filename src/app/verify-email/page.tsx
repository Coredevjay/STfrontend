import type { Metadata } from 'next';
import VerifyEmailClient from './VerifyEmailClient';
import { buildMetadata } from '@/lib/seo';

export const metadata: Metadata = buildMetadata({
  title: 'Verify Email',
  description: 'Verify your SorobanLard email address to activate your account.',
  path: '/verify-email',
});

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  return <VerifyEmailClient token={searchParams.token} />;
}
