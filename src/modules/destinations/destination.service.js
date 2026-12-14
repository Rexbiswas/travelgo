import { destinationRepository } from './destination.repository';
import {
  createDestinationSchema,
  updateDestinationSchema,
  destinationQuerySchema,
} from './destination.validation';
import { isDatabaseConfigured } from '@/lib/config/env';
import { objectIdSchema } from '@/lib/validation/common';
import { NotFoundError } from '@/lib/errors/AppError';
import { destinationsData } from '@/data/travelData';

export const destinationService = {
  async listDestinations(rawQuery) {
    const query = destinationQuerySchema.parse(rawQuery);

    // Fallback to demonstration data when MONGODB_URI is not configured in local dev
    if (!isDatabaseConfigured()) {
      let results = [...destinationsData];
      if (query.q) {
        const needle = query.q.toLowerCase();
        results = results.filter(
          (d) =>
            d.name.toLowerCase().includes(needle) ||
            d.country.toLowerCase().includes(needle) ||
            d.description.toLowerCase().includes(needle)
        );
      }
      if (query.region && query.region.toLowerCase() !== 'all') {
        results = results.filter((d) => d.region.toLowerCase() === query.region.toLowerCase());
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

    const filter = { isActive: query.isActive ?? true };
    if (query.region && query.region.toLowerCase() !== 'all') {
      filter.region = { $regex: `^${query.region}$`, $options: 'i' };
    }
    if (query.country) {
      filter.country = { $regex: query.country, $options: 'i' };
    }
    if (query.category) {
      filter.category = query.category;
    }
    if (query.q) {
      filter.$or = [
        { name: { $regex: query.q, $options: 'i' } },
        { country: { $regex: query.q, $options: 'i' } },
        { city: { $regex: query.q, $options: 'i' } },
      ];
    }

    const res = await destinationRepository.findMany({
      filter,
      page: query.page,
      limit: query.limit,
    });
    return { ...res, source: 'database' };
  },

  async getDestinationById(id) {
    const validId = objectIdSchema.parse(id);
    const doc = await destinationRepository.findById(validId);
    if (!doc) throw new NotFoundError('Destination not found');
    return doc;
  },

  async createDestination(payload) {
    const validated = createDestinationSchema.parse(payload);
    return destinationRepository.create(validated);
  },

  async updateDestination(id, payload) {
    const validId = objectIdSchema.parse(id);
    const updates = updateDestinationSchema.parse(payload);
    const updated = await destinationRepository.updateById(validId, updates);
    if (!updated) throw new NotFoundError('Destination not found');
    return updated;
  },

  async deleteDestination(id) {
    const validId = objectIdSchema.parse(id);
    const deleted = await destinationRepository.deleteById(validId);
    if (!deleted) throw new NotFoundError('Destination not found');
    return deleted;
  },
};
