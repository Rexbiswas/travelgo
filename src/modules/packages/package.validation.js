import { z } from 'zod';
import { paginationQuerySchema } from '@/lib/validation/common';

export const itineraryDaySchema = z.object({
  day: z.coerce.number().int().min(1),
  title: z.string().trim().min(2).max(140),
  details: z.string().trim().max(1000).optional().default(''),
});

export const createPackageSchema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  description: z.string().trim().min(10).max(3000),
  destinations: z.array(z.string().trim()).optional().default([]),
  duration: z.string().trim().min(2).max(60),
  itinerary: z.array(itineraryDaySchema).optional().default([]),
  price: z.object({
    amountINR: z.coerce.number().min(0),
    currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional().default('INR'),
  }),
  images: z.array(z.string().url()).optional().default([]),
  inclusions: z.array(z.string().trim()).optional().default([]),
  exclusions: z.array(z.string().trim()).optional().default([]),
  availabilityStatus: z
    .enum(['demo_only', 'provider_pending', 'available', 'unavailable'])
    .optional()
    .default('demo_only'),
  isActive: z.boolean().optional().default(true),
});

export const updatePackageSchema = createPackageSchema.partial().strict();

export const packageQuerySchema = paginationQuerySchema.extend({
  destination: z.string().trim().max(100).optional(),
  isActive: z.coerce.boolean().optional(),
});
