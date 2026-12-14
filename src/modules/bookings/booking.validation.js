import { z } from 'zod';
import { objectIdSchema, paginationQuerySchema } from '@/lib/validation/common';

export const passengerDetailSchema = z.object({
  fullName: z.string().trim().min(2, 'Passenger name is required').max(100),
  age: z.coerce.number().int().min(0).max(120).optional(),
  gender: z.enum(['male', 'female', 'other', 'unspecified']).optional().default('unspecified'),
  seatPreference: z.string().trim().max(40).optional(),
});

export const fareBreakdownSchema = z.object({
  baseFare: z.coerce.number().min(0),
  taxesAndFees: z.coerce.number().min(0).optional().default(0),
  discount: z.coerce.number().min(0).optional().default(0),
  totalAmount: z.coerce.number().min(0),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP']).optional().default('INR'),
});

/**
 * Supports both structured Phase 2 payloads and backward-compatible Phase 1 BookingModal payloads.
 */
export const createBookingSchema = z
  .object({
    userId: objectIdSchema.nullable().optional(),
    transportType: z
      .enum(['bus', 'train', 'flight', 'hotel', 'package', 'multimodal'])
      .optional()
      .default('hotel'),
    title: z.string().trim().min(2, 'Booking title is required').max(140),
    origin: z.string().trim().max(120).optional().default(''),
    destination: z.string().trim().min(2, 'Destination is required').max(120),
    travelDate: z.coerce.date().optional(),
    returnDate: z.coerce.date().nullable().optional(),
    // Legacy aliases from BookingModal
    checkIn: z.string().trim().optional(),
    checkOut: z.string().trim().optional(),
    guests: z.coerce.number().int().min(1).max(20).optional(),
    price: z.coerce.number().min(0).optional(),
    customerName: z.string().trim().min(2).max(100).optional(),
    customerEmail: z.string().trim().toLowerCase().email().optional(),
    contactName: z.string().trim().min(2).max(100).optional(),
    contactEmail: z.string().trim().toLowerCase().email().optional(),
    passengerDetails: z.array(passengerDetailSchema).min(1).max(15).optional(),
    fareBreakdown: fareBreakdownSchema.optional(),
    providerReference: z.string().trim().max(120).optional().default(''),
  })
  .refine((data) => Boolean(data.contactEmail || data.customerEmail), {
    message: 'Contact email is required',
    path: ['contactEmail'],
  })
  .refine((data) => Boolean(data.contactName || data.customerName), {
    message: 'Contact name is required',
    path: ['contactName'],
  });

export const updateBookingSchema = z
  .object({
    bookingStatus: z
      .enum(['pending', 'awaiting_provider', 'confirmed', 'cancelled', 'completed'])
      .optional(),
    paymentStatus: z.enum(['unpaid', 'pending', 'paid', 'refunded', 'failed']).optional(),
    providerReference: z.string().trim().max(120).optional(),
    travelDate: z.coerce.date().optional(),
    returnDate: z.coerce.date().nullable().optional(),
  })
  .strict();

export const bookingQuerySchema = paginationQuerySchema.extend({
  userId: objectIdSchema.optional(),
  bookingStatus: z
    .enum(['pending', 'awaiting_provider', 'confirmed', 'cancelled', 'completed'])
    .optional(),
  transportType: z
    .enum(['bus', 'train', 'flight', 'hotel', 'package', 'multimodal'])
    .optional(),
  contactEmail: z.string().trim().toLowerCase().email().optional(),
});
