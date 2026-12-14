import crypto from 'crypto';
import { z } from 'zod';
import connectToDatabase from '@/lib/database/mongodb';
import User from '@/models/User';
import { successResponse } from '@/lib/responses/apiResponse';
import { UnauthorizedError, handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derived);
}

export async function POST(request) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const body = await request.json();
    const { email, password } = loginSchema.parse(body);

    await connectToDatabase();
    const user = await User.findOne({ email }).select('+passwordHash').lean();

    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedError('Invalid email or password');
    }

    reqLogger.info({ status: 200, userId: user._id }, 'User logged in');
    return successResponse({
      message: 'Signed in successfully',
      data: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        membership: 'TravelGo Member',
      },
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
