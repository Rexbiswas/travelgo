import { userRepository } from './user.repository';
import { createUserSchema, updateUserProfileSchema } from './user.validation';
import { DuplicateError, NotFoundError } from '@/lib/errors/AppError';

export const userService = {
  async prepareUserRecord(payload) {
    const validated = createUserSchema.parse(payload);
    const existing = await userRepository.findByEmail(validated.email);
    if (existing) {
      throw new DuplicateError('An account with this email already exists', [
        { field: 'email', message: 'Email is already registered' },
      ]);
    }
    return userRepository.create(validated);
  },

  async getUserById(id) {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return user;
  },

  async updateProfile(id, payload) {
    const validated = updateUserProfileSchema.parse(payload);
    const updated = await userRepository.updateById(id, validated);
    if (!updated) throw new NotFoundError('User not found');
    return updated;
  },
};
