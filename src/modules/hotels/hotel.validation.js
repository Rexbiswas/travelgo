import { z } from 'zod';
import { paginationQuerySchema } from '@/lib/validation/common';

export const createHotelSchema = z.object({
  name: z.string().trim().min(2).max(140),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  location: z.string().trim().min(2).max(120),
  address: z.string().trim().max(250).optional().default(''),
  destinationSlug: z.string().trim().toLowerCase().optional().default(''),
  description: z.string().trim().min(10).max(2500),
  images: z.array(z.string().url()).optional().default([]),
  amenities: z.array(z.string().trim()).optional().default([]),
  priceInformation: z.object({
    pricePerNightINR: z.coerce.number().min(0),
    currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional().default('INR'),
    taxesIncluded: z.boolean().optional().default(false),
  }),
  rating: z.coerce.number().min(0).max(5).optional().default(4.5),
  availabilityStatus: z
    .enum(['demo_only', 'provider_pending', 'available', 'sold_out'])
    .optional()
    .default('demo_only'),
  isActive: z.boolean().optional().default(true),
});

export const updateHotelSchema = createHotelSchema.partial().strict();

export const hotelQuerySchema = paginationQuerySchema.extend({
  destination: z.string().trim().max(100).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
});
