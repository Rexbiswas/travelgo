import crypto from 'crypto';
import { bookingRepository } from './booking.repository';
import {
  createBookingSchema,
  updateBookingSchema,
  bookingQuerySchema,
} from './booking.validation';
import { objectIdSchema } from '@/lib/validation/common';
import { NotFoundError, ValidationError } from '@/lib/errors/AppError';

function generateBookingReference() {
  const randomDigits = crypto.randomInt(100000, 999999);
  return `TG-${randomDigits}`;
}

export const bookingService = {
  async listBookings(rawQuery) {
    const query = bookingQuerySchema.parse(rawQuery);
    const filter = {};
    if (query.userId) filter.userId = query.userId;
    if (query.bookingStatus) filter.bookingStatus = query.bookingStatus;
    if (query.transportType) filter.transportType = query.transportType;
    if (query.contactEmail) filter.contactEmail = query.contactEmail;
    if (query.q) {
      filter.$or = [
        { title: { $regex: query.q, $options: 'i' } },
        { destination: { $regex: query.q, $options: 'i' } },
        { bookingReference: { $regex: query.q, $options: 'i' } },
      ];
    }
    return bookingRepository.findMany({ filter, page: query.page, limit: query.limit });
  },

  async getBookingById(id) {
    const validId = objectIdSchema.parse(id);
    const booking = await bookingRepository.findById(validId);
    if (!booking) throw new NotFoundError('Booking not found');
    return booking;
  },

  async createBooking(payload) {
    const validated = createBookingSchema.parse(payload);

    const contactName = validated.contactName || validated.customerName;
    const contactEmail = validated.contactEmail || validated.customerEmail;

    const travelDate =
      validated.travelDate ||
      (validated.checkIn ? new Date(validated.checkIn) : new Date());

    if (Number.isNaN(travelDate.getTime())) {
      throw new ValidationError('Invalid travel date', [
        { field: 'travelDate', message: 'Travel date must be a valid date' },
      ]);
    }

    const returnDate =
      validated.returnDate ||
      (validated.checkOut ? new Date(validated.checkOut) : null);

    const passengerDetails = validated.passengerDetails || [
      {
        fullName: contactName,
        gender: 'unspecified',
        seatPreference: `${validated.guests || 1} Guest(s)`,
      },
    ];

    const total = validated.fareBreakdown?.totalAmount ?? validated.price ?? 0;
    const fareBreakdown = validated.fareBreakdown || {
      baseFare: total,
      taxesAndFees: 0,
      discount: 0,
      totalAmount: total,
      currency: 'INR',
    };

    const bookingReference = generateBookingReference();

    // Never fabricate provider confirmation in Phase 2 — records start as 'pending'
    return bookingRepository.create({
      bookingReference,
      userId: validated.userId || null,
      transportType: validated.transportType,
      title: validated.title,
      origin: validated.origin,
      destination: validated.destination,
      travelDate,
      returnDate,
      passengerDetails,
      fareBreakdown,
      bookingStatus: 'pending',
      paymentStatus: 'unpaid',
      providerReference: validated.providerReference || '',
      contactName,
      contactEmail,
    });
  },

  async updateBooking(id, payload) {
    const validId = objectIdSchema.parse(id);
    const updates = updateBookingSchema.parse(payload);
    const updated = await bookingRepository.updateById(validId, updates);
    if (!updated) throw new NotFoundError('Booking not found');
    return updated;
  },

  async deleteBooking(id) {
    const validId = objectIdSchema.parse(id);
    const deleted = await bookingRepository.deleteById(validId);
    if (!deleted) throw new NotFoundError('Booking not found');
    return deleted;
  },
};
