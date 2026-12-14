import { describe, it, expect, vi, beforeEach } from 'vitest';
import { z } from 'zod';

import { getEnv, isDatabaseConfigured, requireDatabaseUri } from '@/lib/config/env';
import { successResponse, errorResponse } from '@/lib/responses/apiResponse';
import {
  handleApiError,
  ValidationError,
  NotFoundError,
  DuplicateError,
  DatabaseConnectionError,
} from '@/lib/errors/AppError';
import { objectIdSchema, paginationQuerySchema } from '@/lib/validation/common';
import { createUserSchema, updateUserProfileSchema } from '@/modules/users/user.validation';
import { createBookingSchema, updateBookingSchema } from '@/modules/bookings/booking.validation';
import { createDestinationSchema } from '@/modules/destinations/destination.validation';
import { createHotelSchema } from '@/modules/hotels/hotel.validation';
import { createPackageSchema } from '@/modules/packages/package.validation';

import User from '@/models/User';
import Booking from '@/models/Booking';
import Destination from '@/models/Destination';
import Hotel from '@/models/Hotel';
import Package from '@/models/Package';

import { bookingService } from '@/modules/bookings/booking.service';
import { bookingRepository } from '@/modules/bookings/booking.repository';

import { GET as getHealth } from '@/app/api/health/route';
import { GET as getDocs } from '@/app/api/docs/route';
import { GET as getDestinations } from '@/app/api/destinations/route';
import { GET as getHotels } from '@/app/api/hotels/route';
import { GET as getPackages } from '@/app/api/packages/route';
import { POST as postBooking } from '@/app/api/bookings/route';
import { GET as getBookingById } from '@/app/api/bookings/[id]/route';

describe('Phase 2 Backend Architecture — Unit & Integration Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Environment & Response Helpers', () => {
    it('validates server environment defaults safely', () => {
      const env = getEnv();
      expect(['development', 'test', 'production']).toContain(env.NODE_ENV);
      expect(typeof isDatabaseConfigured()).toBe('boolean');
      if (!isDatabaseConfigured()) {
        expect(() => requireDatabaseUri()).toThrow(/MONGODB_URI/);
      }
    });

    it('formats standard success and error responses', async () => {
      const ok = successResponse({ data: { id: 1 }, message: 'OK', status: 201 });
      expect(ok.status).toBe(201);
      expect(await ok.json()).toEqual({ success: true, message: 'OK', data: { id: 1 } });

      const err = errorResponse({ message: 'Bad', errors: [{ field: 'x', message: 'req' }], status: 400 });
      expect(err.status).toBe(400);
      expect(await err.json()).toEqual({
        success: false,
        message: 'Bad',
        errors: [{ field: 'x', message: 'req' }],
      });
    });
  });

  describe('Centralized Error Handler', () => {
    it('maps ZodError, AppError subclasses, Mongoose errors, and masks internal 500 details', async () => {
      const zodRes = handleApiError(
        new z.ZodError([{ code: 'custom', path: ['email'], message: 'Invalid email' }])
      );
      expect(zodRes.status).toBe(400);

      expect(handleApiError(new ValidationError('Invalid')).status).toBe(400);
      expect(handleApiError(new NotFoundError('Missing')).status).toBe(404);
      expect(handleApiError(new DuplicateError('Exists')).status).toBe(409);
      expect(handleApiError(new DatabaseConnectionError('Down')).status).toBe(503);

      const dupRes = handleApiError({ code: 11000, keyPattern: { slug: 1 } });
      expect(dupRes.status).toBe(409);

      const castRes = handleApiError({ name: 'CastError', path: 'id' });
      expect(castRes.status).toBe(400);

      const internalRes = handleApiError(new Error('mongodb+srv://secret:pass@cluster'));
      expect(internalRes.status).toBe(500);
      const body = await internalRes.json();
      expect(body.message).toBe('An unexpected server error occurred');
      expect(JSON.stringify(body)).not.toContain('secret');
    });
  });

  describe('Zod Validation Schemas', () => {
    it('validates ObjectIds and pagination defaults', () => {
      expect(objectIdSchema.safeParse('507f1f77bcf86cd799439011').success).toBe(true);
      expect(objectIdSchema.safeParse('not-an-objectid').success).toBe(false);
      expect(paginationQuerySchema.parse({}).limit).toBe(20);
    });

    it('validates user, booking, destination, hotel, and package schemas', () => {
      expect(
        createUserSchema.safeParse({
          name: 'Alex Morgan',
          email: 'Alex@TravelGo.com',
          passwordHash: 'hashed_bcrypt_value_123',
        }).success
      ).toBe(true);
      expect(updateUserProfileSchema.safeParse({ role: 'admin' }).success).toBe(false); // strict rejects unsafe role assignment

      expect(
        createBookingSchema.safeParse({
          transportType: 'flight',
          title: 'Delhi to Mumbai',
          destination: 'Mumbai',
          contactName: 'Alex Morgan',
          contactEmail: 'alex@travelgo.com',
          price: 5400,
        }).success
      ).toBe(true);
      expect(createBookingSchema.safeParse({ title: 'Missing Contact' }).success).toBe(false);
      expect(updateBookingSchema.safeParse({ bookingStatus: 'cancelled' }).success).toBe(true);

      expect(
        createDestinationSchema.safeParse({
          name: 'Goa',
          slug: 'goa-india',
          country: 'India',
          description: 'Sunlit beaches, coastal heritage, and vibrant local culture.',
        }).success
      ).toBe(true);

      expect(
        createHotelSchema.safeParse({
          name: 'Sea Breeze Resort',
          slug: 'sea-breeze-resort',
          location: 'Goa, India',
          description: 'Beachfront resort with modern suites and pool.',
          priceInformation: { pricePerNightINR: 6500 },
        }).success
      ).toBe(true);

      expect(
        createPackageSchema.safeParse({
          title: 'Goa Coastal Escape',
          slug: 'goa-coastal-escape',
          description: 'Four-day coastal getaway with guided excursions.',
          duration: '4 Days / 3 Nights',
          price: { amountINR: 18500 },
        }).success
      ).toBe(true);
    });
  });

  describe('Mongoose Models & Indexes', () => {
    it('enforces schema validation, passwordHash hiding, and required indexes', () => {
      expect(User.schema.path('passwordHash').options.select).toBe(false);
      expect(User.schema.path('email').options.unique).toBe(true);
      expect(Booking.schema.path('bookingReference').options.unique).toBe(true);
      expect(Destination.schema.path('slug').options.unique).toBe(true);
      expect(Hotel.schema.path('slug').options.unique).toBe(true);
      expect(Package.schema.path('slug').options.unique).toBe(true);

      const invalidBooking = new Booking({ title: 'Incomplete' });
      const err = invalidBooking.validateSync();
      expect(err).toBeDefined();
      expect(err.errors.bookingReference).toBeDefined();
      expect(err.errors.transportType).toBeDefined();
    });
  });

  describe('Service Layer & Route Handlers Integration', () => {
    it('creates pending bookings via bookingService without fabricating provider confirmation', async () => {
      const createSpy = vi.spyOn(bookingRepository, 'create').mockImplementation(async (doc) => ({
        _id: '507f1f77bcf86cd799439011',
        ...doc,
      }));

      const result = await bookingService.createBooking({
        transportType: 'train',
        title: 'Rajdhani Express',
        origin: 'New Delhi',
        destination: 'Mumbai',
        contactName: 'Alex Morgan',
        contactEmail: 'alex@travelgo.com',
        price: 2450,
      });

      expect(createSpy).toHaveBeenCalledTimes(1);
      expect(result.bookingStatus).toBe('pending');
      expect(result.paymentStatus).toBe('unpaid');
      expect(result.bookingReference).toMatch(/^TG-\d{6}$/);
    });

    it('serves health, OpenAPI docs, and demonstration catalog routes cleanly', async () => {
      const healthRes = await getHealth(new Request('http://localhost:3000/api/health'));
      expect(healthRes.status).toBe(200);
      const healthBody = await healthRes.json();
      expect(healthBody.success).toBe(true);

      const docsRes = await getDocs();
      expect(docsRes.status).toBe(200);
      const docsBody = await docsRes.json();
      expect(docsBody.openapi).toBe('3.0.3');

      const destRes = await getDestinations(new Request('http://localhost:3000/api/destinations?q=paris'));
      expect(destRes.status).toBe(200);
      const destBody = await destRes.json();
      expect(destBody.success).toBe(true);
      expect(destBody.data.length).toBeGreaterThan(0);

      const hotelRes = await getHotels(new Request('http://localhost:3000/api/hotels?sortBy=price_asc'));
      expect(hotelRes.status).toBe(200);

      const pkgRes = await getPackages(new Request('http://localhost:3000/api/packages'));
      expect(pkgRes.status).toBe(200);
    });

    it('rejects invalid POST booking payloads and malformed ObjectIds with 400', async () => {
      const badPost = await postBooking(
        new Request('http://localhost:3000/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: 'X' }),
        })
      );
      expect(badPost.status).toBe(400);
      const badPostBody = await badPost.json();
      expect(badPostBody.success).toBe(false);

      const badId = await getBookingById(new Request('http://localhost:3000/api/bookings/bad-id'), {
        params: Promise.resolve({ id: 'bad-id' }),
      });
      expect(badId.status).toBe(400);
    });
  });
});
