import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import BundlesPage from '../page';
import type { Bundle } from '@/types';

const list = vi.fn();

vi.mock('@/lib/api/services', () => ({
  bundlesApi: { list: (...args: unknown[]) => list(...args) },
}));

function makeBundle(overrides: Partial<Bundle> = {}): Bundle {
  return {
    id: 'b1',
    slug: 'soroban-starter',
    title: 'Soroban Starter Pack',
    description: 'Everything to start building on Soroban.',
    thumbnailUrl: null,
    totalValue: 100,
    bundlePrice: 80,
    courses: [{ id: 'c1' }, { id: 'c2' }] as unknown as Bundle['courses'],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('Bundles listing page', () => {
  beforeEach(() => {
    list.mockReset();
  });

  it('shows a loading state while fetching', () => {
    list.mockReturnValue(new Promise(() => {}));
    render(<BundlesPage />);
    expect(screen.getByText(/Loading bundles/i)).toBeInTheDocument();
  });

  it('renders each bundle with a link, price and discount', async () => {
    list.mockResolvedValue([makeBundle()]);
    render(<BundlesPage />);

    const link = await screen.findByRole('link', { name: /Soroban Starter Pack/i });
    expect(link).toHaveAttribute('href', '/bundles/soroban-starter');
    expect(screen.getByText('80.00 USDC')).toBeInTheDocument();
    expect(screen.getByText('-20%')).toBeInTheDocument();
    expect(screen.getByText('2 courses')).toBeInTheDocument();
  });

  it('shows an empty state when there are no bundles', async () => {
    list.mockResolvedValue([]);
    render(<BundlesPage />);

    expect(await screen.findByText(/No bundles yet/i)).toBeInTheDocument();
  });

  it('shows an error message when loading fails', async () => {
    list.mockRejectedValue(new Error('Network down'));
    render(<BundlesPage />);

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Network down'));
  });
});
