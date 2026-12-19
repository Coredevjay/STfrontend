import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useWishlistStore, useWishlistCount, useIsWishlisted } from './use-wishlist-store';

describe('useWishlistStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useWishlistStore.setState({ courseIds: [] });
  });

  it('toggles a course on and off', () => {
    act(() => useWishlistStore.getState().toggle('course-1'));
    expect(useWishlistStore.getState().courseIds).toEqual(['course-1']);

    act(() => useWishlistStore.getState().toggle('course-1'));
    expect(useWishlistStore.getState().courseIds).toEqual([]);
  });

  it('add does not duplicate an existing course', () => {
    act(() => {
      useWishlistStore.getState().add('course-1');
      useWishlistStore.getState().add('course-1');
    });
    expect(useWishlistStore.getState().courseIds).toEqual(['course-1']);
  });

  it('remove and clear drop courses', () => {
    act(() => useWishlistStore.setState({ courseIds: ['a', 'b', 'c'] }));

    act(() => useWishlistStore.getState().remove('b'));
    expect(useWishlistStore.getState().courseIds).toEqual(['a', 'c']);

    act(() => useWishlistStore.getState().clear());
    expect(useWishlistStore.getState().courseIds).toEqual([]);
  });

  it('persists only the course ids to localStorage', () => {
    act(() => useWishlistStore.getState().toggle('course-1'));

    const stored = JSON.parse(localStorage.getItem('sorobanlard_wishlist') ?? '{}');
    expect(stored.state).toEqual({ courseIds: ['course-1'] });
  });

  it('useIsWishlisted reflects membership', () => {
    act(() => useWishlistStore.getState().add('course-1'));

    const { result } = renderHook(() => useIsWishlisted('course-1'));
    expect(result.current).toBe(true);

    const other = renderHook(() => useIsWishlisted('course-2'));
    expect(other.result.current).toBe(false);
  });

  it('useWishlistCount returns the number of saved courses', () => {
    act(() => useWishlistStore.setState({ courseIds: ['a', 'b'] }));

    const { result } = renderHook(() => useWishlistCount());
    expect(result.current).toBe(2);
  });
});
