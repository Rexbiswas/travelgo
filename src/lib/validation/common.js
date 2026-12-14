import { z } from 'zod';

/**
 * Validates a 24-character hexadecimal MongoDB ObjectId string.
 */
export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid MongoDB ObjectId format');

/**
 * Reusable pagination & search query schema.
 */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  sortBy: z.string().trim().max(40).optional(),
});

/**
 * Parses URLSearchParams into a plain object, omitting null/empty values.
 */
export function searchParamsToObject(searchParams) {
  const obj = {};
  for (const [key, value] of searchParams.entries()) {
    if (value !== '') {
      obj[key] = value;
    }
  }
  return obj;
}
