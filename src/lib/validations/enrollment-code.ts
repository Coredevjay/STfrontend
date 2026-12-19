import { z } from 'zod';

export const enrollmentCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Enter an enrollment code.')
    .min(4, 'Codes are at least 4 characters.')
    .max(32, 'Codes are at most 32 characters.')
    .regex(/^[A-Za-z0-9-]+$/, 'Codes can only contain letters, numbers and dashes.')
    .transform((value) => value.toUpperCase()),
});

export type EnrollmentCodeFormValues = z.input<typeof enrollmentCodeSchema>;
