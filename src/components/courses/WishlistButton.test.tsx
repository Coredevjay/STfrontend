import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, it, expect } from 'vitest';
import { WishlistButton } from './WishlistButton';
import { useWishlistStore } from '@/lib/hooks/use-wishlist-store';

describe('WishlistButton', () => {
  beforeEach(() => {
    localStorage.clear();
    useWishlistStore.setState({ courseIds: [] });
  });

  it('saves the course to the wishlist when clicked', () => {
    render(<WishlistButton courseId="course-1" />);

    const button = screen.getByRole('button', { name: /save to wishlist/i });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(button);

    expect(useWishlistStore.getState().courseIds).toEqual(['course-1']);
    expect(screen.getByRole('button', { name: /save to wishlist/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('removes the course when clicked again', () => {
    useWishlistStore.setState({ courseIds: ['course-1'] });
    render(<WishlistButton courseId="course-1" />);

    fireEvent.click(screen.getByRole('button', { name: /save to wishlist/i }));

    expect(useWishlistStore.getState().courseIds).toEqual([]);
    expect(screen.getByRole('button', { name: /save to wishlist/i })).toHaveAttribute('aria-pressed', 'false');
  });

  it('keeps a constant accessible name so screen readers announce only the pressed state', () => {
    const { rerender } = render(<WishlistButton courseId="course-1" />);
    const name = screen.getByRole('button').textContent;

    fireEvent.click(screen.getByRole('button'));
    rerender(<WishlistButton courseId="course-1" />);

    expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText(/saved to wishlist/i)).toBeNull();
  });
});
