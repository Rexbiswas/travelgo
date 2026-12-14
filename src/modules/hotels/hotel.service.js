import { hotelRepository } from './hotel.repository';
import { createHotelSchema, updateHotelSchema, hotelQuerySchema } from './hotel.validation';
import { isDatabaseConfigured } from '@/lib/config/env';
import { objectIdSchema } from '@/lib/validation/common';
import { NotFoundError } from '@/lib/errors/AppError';
import { hotelsData } from '@/data/travelData';

export const hotelService = {
  async listHotels(rawQuery) {
    const query = hotelQuerySchema.parse(rawQuery);

    if (!isDatabaseConfigured()) {
      let results = [...hotelsData];
      if (query.q) {
        const needle = query.q.toLowerCase();
        results = results.filter(
          (h) =>
            h.name.toLowerCase().includes(needle) ||
            h.location.toLowerCase().includes(needle) ||
            h.description.toLowerCase().includes(needle)
        );
      }
      if (query.destination && query.destination.toLowerCase() !== 'all') {
        const dest = query.destination.toLowerCase();
        results = results.filter(
          (h) => h.destinationId === dest || h.location.toLowerCase().includes(dest)
        );
      }
      if (query.maxPrice !== undefined) {
        results = results.filter((h) => h.pricePerNight <= query.maxPrice);
      }
      if (query.minRating !== undefined) {
        results = results.filter((h) => h.rating >= query.minRating);
      }
      if (query.sortBy === 'price_asc') {
        results.sort((a, b) => a.pricePerNight - b.pricePerNight);
      } else if (query.sortBy === 'price_desc') {
        results.sort((a, b) => b.pricePerNight - a.pricePerNight);
      } else if (query.sortBy === 'rating') {
        results.sort((a, b) => b.rating - a.rating);
      }
      const start = (query.page - 1) * query.limit;
      const items = results.slice(start, start + query.limit);
      return {
        items,
        total: results.length,
        page: query.page,
        limit: query.limit,
        totalPages: Math.ceil(results.length / query.limit) || 1,
        source: 'demonstration',
      };
    }

    const filter = { isActive: true };
    if (query.destination && query.destination.toLowerCase() !== 'all') {
      filter.$or = [
        { destinationSlug: query.destination.toLowerCase() },
        { location: { $regex: query.destination, $options: 'i' } },
      ];
    }
    if (query.maxPrice !== undefined) {
      filter['priceInformation.pricePerNightINR'] = { $lte: query.maxPrice };
    }
    if (query.minRating !== undefined) {
      filter.rating = { $gte: query.minRating };
    }
    if (query.q) {
      filter.name = { $regex: query.q, $options: 'i' };
    }

    let sort = { rating: -1 };
    if (query.sortBy === 'price_asc') sort = { 'priceInformation.pricePerNightINR': 1 };
    if (query.sortBy === 'price_desc') sort = { 'priceInformation.pricePerNightINR': -1 };

    const res = await hotelRepository.findMany({
      filter,
      page: query.page,
      limit: query.limit,
      sort,
    });
    return { ...res, source: 'database' };
  },

  async getHotelById(id) {
    const validId = objectIdSchema.parse(id);
    const doc = await hotelRepository.findById(validId);
    if (!doc) throw new NotFoundError('Hotel not found');
    return doc;
  },

  async createHotel(payload) {
    const validated = createHotelSchema.parse(payload);
    return hotelRepository.create(validated);
  },

  async updateHotel(id, payload) {
    const validId = objectIdSchema.parse(id);
    const updates = updateHotelSchema.parse(payload);
    const updated = await hotelRepository.updateById(validId, updates);
    if (!updated) throw new NotFoundError('Hotel not found');
    return updated;
  },

  async deleteHotel(id) {
    const validId = objectIdSchema.parse(id);
    const deleted = await hotelRepository.deleteById(validId);
    if (!deleted) throw new NotFoundError('Hotel not found');
    return deleted;
  },
};
