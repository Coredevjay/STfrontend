'use client';

import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsWishlisted, useWishlistStore } from '@/lib/hooks/use-wishlist-store';

interface WishlistButtonProps {
  courseId: string;
  className?: string;
}

/** Full-width save/unsave control for the course detail page. */
export function WishlistButton({ courseId, className }: WishlistButtonProps) {
  const isWishlisted = useIsWishlisted(courseId);
  const toggle = useWishlistStore((state) => state.toggle);

  return (
    <button
      type="button"
      onClick={() => toggle(courseId)}
      aria-pressed={isWishlisted}
      className={cn(
        'btn-secondary w-full flex items-center justify-center gap-2 px-5 py-3',
        className,
      )}
    >
      <Heart
        aria-hidden="true"
        className={cn(
          'w-4 h-4 transition-colors',
          isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-gray-400',
        )}
      />
      {isWishlisted ? 'Saved to wishlist' : 'Save to wishlist'}
    </button>
  );
}
