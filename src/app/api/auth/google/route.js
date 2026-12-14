import crypto from 'crypto';
import { z } from 'zod';
import connectToDatabase from '@/lib/database/mongodb';
import User from '@/models/User';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

const googleAuthSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(80),
  email: z.string().trim().toLowerCase().email('Valid Google email is required'),
});

export async function POST(request) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const body = await request.json();
    const { name, email } = googleAuthSchema.parse(body);

    await connectToDatabase();
    let user = await User.findOne({ email }).lean();

    if (!user) {
      const randomSecret = crypto.randomBytes(24).toString('hex');
      const salt = crypto.randomBytes(16).toString('hex');
      const derived = crypto.scryptSync(randomSecret, salt, 64).toString('hex');
      const created = await User.create({
        name,
        email,
        passwordHash: `${salt}:${derived}`,
        role: 'user',
        accountStatus: 'active',
        emailVerified: true,
      });
      user = created.toObject();
    }

    reqLogger.info({ status: 200, userId: user._id }, 'Google sign-in completed');
    return successResponse({
      message: 'Signed in with Google',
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
