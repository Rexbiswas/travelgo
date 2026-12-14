import crypto from 'crypto';
import { z } from 'zod';
import connectToDatabase from '@/lib/database/mongodb';
import User from '@/models/User';
import { successResponse } from '@/lib/responses/apiResponse';
import { DuplicateError, handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

const signupSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export async function POST(request) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const body = await request.json();
    const { name, email, password } = signupSchema.parse(body);

    await connectToDatabase();
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      throw new DuplicateError('An account with this email already exists', [
        { field: 'email', message: 'Email is already registered' },
      ]);
    }

    const passwordHash = hashPassword(password);
    const created = await User.create({
      name,
      email,
      passwordHash,
      role: 'user',
      accountStatus: 'active',
      emailVerified: false,
    });

    reqLogger.info({ status: 201, userId: created._id }, 'User signed up');
    return successResponse({
      message: 'Account created successfully',
      status: 201,
      data: {
        id: created._id.toString(),
        name: created.name,
        email: created.email,
        role: created.role,
        membership: 'TravelGo Member',
      },
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
