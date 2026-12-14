import connectToDatabase from '@/lib/database/mongodb';
import Hotel from '@/models/Hotel';

export const hotelRepository = {
  async findMany({ filter = {}, page = 1, limit = 20, sort = { rating: -1 } }) {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Hotel.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Hotel.countDocuments(filter),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  },

  async findById(id) {
    await connectToDatabase();
    return Hotel.findById(id).lean();
  },

  async create(data) {
    await connectToDatabase();
    const doc = await Hotel.create(data);
    return doc.toObject();
  },

  async updateById(id, updates) {
    await connectToDatabase();
    return Hotel.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },

  async deleteById(id) {
    await connectToDatabase();
    return Hotel.findByIdAndDelete(id).lean();
  },
};
