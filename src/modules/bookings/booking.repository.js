import connectToDatabase from '@/lib/database/mongodb';
import Booking from '@/models/Booking';

export const bookingRepository = {
  async findMany({ filter = {}, page = 1, limit = 20, sort = { createdAt: -1 } }) {
    await connectToDatabase();
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      Booking.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Booking.countDocuments(filter),
    ]);
    return { items, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  },

  async findById(id) {
    await connectToDatabase();
    return Booking.findById(id).lean();
  },

  async findByReference(bookingReference) {
    await connectToDatabase();
    return Booking.findOne({ bookingReference: bookingReference.toUpperCase() }).lean();
  },

  async create(data) {
    await connectToDatabase();
    const doc = await Booking.create(data);
    return doc.toObject();
  },

  async updateById(id, updates) {
    await connectToDatabase();
    return Booking.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },

  async deleteById(id) {
    await connectToDatabase();
    return Booking.findByIdAndDelete(id).lean();
  },
};
