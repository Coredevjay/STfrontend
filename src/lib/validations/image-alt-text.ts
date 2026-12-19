import { z } from 'zod';

export const MAX_IMAGE_ALT_TEXT_LENGTH = 125;

const IMAGE_FILE_NAME_PATTERN = /\.(jpe?g|png|webp|gif|avif|bmp|svg|heic)$/i;

export const imageAltTextSchema = z
  .string()
  .trim()
  .min(1, 'Describe what the image shows for screen reader users.')
  .max(
    MAX_IMAGE_ALT_TEXT_LENGTH,
    `Keep the description to ${MAX_IMAGE_ALT_TEXT_LENGTH} characters or fewer.`,
  )
  .refine(
    (value) => !IMAGE_FILE_NAME_PATTERN.test(value),
    'Describe the image instead of using its file name.',
  );

/** Returns an error message for invalid alt text, or `undefined` when it is valid. */
export function getImageAltTextError(value: string): string | undefined {
  const result = imageAltTextSchema.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}
