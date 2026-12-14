import { z } from 'zod';
import { paginationQuerySchema } from '@/lib/validation/common';

export const createDestinationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  country: z.string().trim().min(2).max(80),
  state: z.string().trim().max(80).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  region: z.string().trim().max(60).optional().default(''),
  description: z.string().trim().min(10).max(2000),
  images: z.array(z.string().url()).optional().default([]),
  category: z
    .enum(['beach', 'mountain', 'city', 'heritage', 'adventure', 'luxury', 'general'])
    .optional()
    .default('general'),
  popularityStatus: z
    .enum(['trending', 'popular', 'featured', 'standard'])
    .optional()
    .default('standard'),
  priceFromINR: z.coerce.number().min(0).optional().default(0),
  rating: z.coerce.number().min(0).max(5).optional().default(4.5),
  isActive: z.boolean().optional().default(true),
});

export const updateDestinationSchema = createDestinationSchema.partial().strict();

export const destinationQuerySchema = paginationQuerySchema.extend({
  region: z.string().trim().max(60).optional(),
  country: z.string().trim().max(80).optional(),
  category: z
    .enum(['beach', 'mountain', 'city', 'heritage', 'adventure', 'luxury', 'general'])
    .optional(),
  isActive: z.coerce.boolean().optional(),
});
