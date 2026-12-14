import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  passwordHash: z.string().min(10, 'Password hash is required'),
  phone: z.string().trim().max(20).optional().default(''),
  profileImage: z.string().trim().url().optional().or(z.literal('')).default(''),
  role: z.enum(['user', 'operator', 'admin']).optional().default('user'),
});

export const updateUserProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z.string().trim().max(20).optional(),
    profileImage: z.string().trim().url().optional().or(z.literal('')),
  })
  .strict();
