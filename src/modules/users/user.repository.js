import connectToDatabase from '@/lib/database/mongodb';
import User from '@/models/User';

export const userRepository = {
  async findById(id) {
    await connectToDatabase();
    return User.findById(id).lean();
  },

  async findByEmail(email) {
    await connectToDatabase();
    return User.findOne({ email: email.toLowerCase() }).lean();
  },

  async create(data) {
    await connectToDatabase();
    const user = await User.create(data);
    const obj = user.toObject();
    delete obj.passwordHash;
    return obj;
  },

  async updateById(id, updates) {
    await connectToDatabase();
    return User.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  },
};
