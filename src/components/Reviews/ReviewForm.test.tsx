import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { ReviewForm } from './ReviewForm';

const LONG_TEXT = 'x'.repeat(60);

function addImage(name = 'photo-1.png') {
  const input = document.querySelector('input[type="file"][accept*="image/jpeg"]') as HTMLInputElement;
  const file = new File(['img'], name, { type: 'image/png' });
  fireEvent.change(input, { target: { files: [file] } });
}

function fillRequiredFields() {
  fireEvent.click(screen.getAllByRole('radio')[4]);
  fireEvent.change(screen.getByLabelText('Your review'), { target: { value: LONG_TEXT } });
}

describe('ReviewForm image alt text', () => {
  beforeAll(() => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
  });

  it('shows an alt text field for each added image', () => {
    render(<ReviewForm />);
    addImage();
    expect(screen.getByPlaceholderText('Describe this image')).toBeInTheDocument();
  });

  it('blocks submission and shows an error when an image has no alt text', async () => {
    const onSubmit = vi.fn(async () => {});
    render(<ReviewForm onSubmit={onSubmit} />);
    fillRequiredFields();
    addImage();

    fireEvent.click(screen.getByRole('button', { name: /submit review/i }));

    expect(await screen.findByText(/describe what the image shows/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Describe this image')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects a file name as alt text', async () => {
    const onSubmit = vi.fn(async () => {});
    render(<ReviewForm onSubmit={onSubmit} />);
    fillRequiredFields();
    addImage('IMG_2041.png');

    fireEvent.change(screen.getByPlaceholderText('Describe this image'), {
      target: { value: 'IMG_2041.png' },
    });
    fireEvent.click(screen.getByRole('button', { name: /submit review/i }));

    expect(await screen.findByText(/instead of using its file name/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits once every image has valid alt text', async () => {
    const onSubmit = vi.fn(async () => {});
    render(<ReviewForm onSubmit={onSubmit} />);
    fillRequiredFields();
    addImage();

    fireEvent.change(screen.getByPlaceholderText('Describe this image'), {
      target: { value: 'Learner showing a completed Soroban contract' },
    });
    fireEvent.click(screen.getByRole('button', { name: /submit review/i }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });
});
