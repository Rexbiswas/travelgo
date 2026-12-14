import connectToDatabase from '@/lib/database/mongodb';
import Destination from '@/models/Destination';

export const destinationRepository = {
  async findMany({ filter = {}, page = 1, limit = 20, sort = { rating: -1 } }) {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Destination.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Destination.countDocuments(filter),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  },

  async findById(id) {
    await connectToDatabase();
    return Destination.findById(id).lean();
  },

  async findBySlug(slug) {
    await connectToDatabase();
    return Destination.findOne({ slug: slug.toLowerCase() }).lean();
  },

  async create(data) {
    await connectToDatabase();
    const doc = await Destination.create(data);
    return doc.toObject();
  },

  async updateById(id, updates) {
    await connectToDatabase();
    return Destination.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },

  async deleteById(id) {
    await connectToDatabase();
    return Destination.findByIdAndDelete(id).lean();
  },
};
