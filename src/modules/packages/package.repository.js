import connectToDatabase from '@/lib/database/mongodb';
import Package from '@/models/Package';

export const packageRepository = {
  async findMany({ filter = {}, page = 1, limit = 20, sort = { createdAt: -1 } }) {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Package.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Package.countDocuments(filter),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  },

  async findById(id) {
    await connectToDatabase();
    return Package.findById(id).lean();
  },

  async create(data) {
    await connectToDatabase();
    const doc = await Package.create(data);
    return doc.toObject();
  },

  async updateById(id, updates) {
    await connectToDatabase();
    return Package.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },

  async deleteById(id) {
    await connectToDatabase();
    return Package.findByIdAndDelete(id).lean();
  },
};
