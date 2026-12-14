import { packageRepository } from './package.repository';
import {
  createPackageSchema,
  updatePackageSchema,
  packageQuerySchema,
} from './package.validation';
import { isDatabaseConfigured } from '@/lib/config/env';
import { objectIdSchema } from '@/lib/validation/common';
import { NotFoundError } from '@/lib/errors/AppError';
import { packagesData } from '@/data/travelData';

export const packageService = {
  async listPackages(rawQuery) {
    const query = packageQuerySchema.parse(rawQuery);

    if (!isDatabaseConfigured()) {
      let results = [...packagesData];
      if (query.q) {
        const needle = query.q.toLowerCase();
        results = results.filter(
          (p) =>
            p.title.toLowerCase().includes(needle) ||
            p.destination.toLowerCase().includes(needle)
        );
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
    if (query.destination) {
      filter.destinations = { $regex: query.destination, $options: 'i' };
    }
    if (query.q) {
      filter.title = { $regex: query.q, $options: 'i' };
    }

    const res = await packageRepository.findMany({
      filter,
      page: query.page,
      limit: query.limit,
    });
    return { ...res, source: 'database' };
  },

  async getPackageById(id) {
    const validId = objectIdSchema.parse(id);
    const doc = await packageRepository.findById(validId);
    if (!doc) throw new NotFoundError('Package not found');
    return doc;
  },

  async createPackage(payload) {
    const validated = createPackageSchema.parse(payload);
    return packageRepository.create(validated);
  },

  async updatePackage(id, payload) {
    const validId = objectIdSchema.parse(id);
    const updates = updatePackageSchema.parse(payload);
    const updated = await packageRepository.updateById(validId, updates);
    if (!updated) throw new NotFoundError('Package not found');
    return updated;
  },

  async deletePackage(id) {
    const validId = objectIdSchema.parse(id);
    const deleted = await packageRepository.deleteById(validId);
    if (!deleted) throw new NotFoundError('Package not found');
    return deleted;
  },
};
