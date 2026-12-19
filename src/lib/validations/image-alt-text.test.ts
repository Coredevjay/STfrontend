import { describe, expect, it } from 'vitest';
import { MAX_IMAGE_ALT_TEXT_LENGTH, getImageAltTextError } from './image-alt-text';

describe('getImageAltTextError', () => {
  it('accepts a meaningful description', () => {
    expect(getImageAltTextError('Instructor demonstrating the Soroban CLI')).toBeUndefined();
  });

  it('trims surrounding whitespace before checking', () => {
    expect(getImageAltTextError('   ')).toBe('Describe what the image shows for screen reader users.');
    expect(getImageAltTextError('  A chart of results  ')).toBeUndefined();
  });

  it('rejects empty alt text', () => {
    expect(getImageAltTextError('')).toBe('Describe what the image shows for screen reader users.');
  });

  it('rejects alt text longer than the maximum length', () => {
    expect(getImageAltTextError('a'.repeat(MAX_IMAGE_ALT_TEXT_LENGTH))).toBeUndefined();
    expect(getImageAltTextError('a'.repeat(MAX_IMAGE_ALT_TEXT_LENGTH + 1))).toBe(
      `Keep the description to ${MAX_IMAGE_ALT_TEXT_LENGTH} characters or fewer.`,
    );
  });

  it.each(['screenshot.png', 'IMG_2041.JPG', 'photo.webp', 'diagram.gif', 'pic.jpeg'])(
    'rejects a file name used as alt text: %s',
    (fileName) => {
      expect(getImageAltTextError(fileName)).toBe(
        'Describe the image instead of using its file name.',
      );
    },
  );
});
