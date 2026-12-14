import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import connectToDatabase from '@/lib/database/mongodb';
import User from '@/models/User';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

function getOrigin(request) {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }
  return new URL(request.url).origin || process.env.APP_URL || 'http://localhost:3000';
}

export async function GET(request) {
  const origin = getOrigin(request);
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    return NextResponse.redirect(`${origin}/login?error=google_not_configured`);
  }

  const state = crypto.randomBytes(16).toString('hex');
  const redirectUri = `${origin}/api/auth/google/callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  });

  const response = NextResponse.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
  );

  response.cookies.set('travelgo_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: origin.startsWith('https://'),
    path: '/',
    maxAge: 600,
  });

  return response;
}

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
