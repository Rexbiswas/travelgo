import crypto from 'crypto';
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/database/mongodb';
import User from '@/models/User';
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
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);
  const origin = getOrigin(request);

  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const oauthError = searchParams.get('error');

    if (oauthError || !code) {
      return NextResponse.redirect(`${origin}/login?error=google_cancelled`);
    }

    const storedState = request.cookies.get('travelgo_oauth_state')?.value;
    if (!storedState || storedState !== state) {
      return NextResponse.redirect(`${origin}/login?error=google_state_mismatch`);
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      return NextResponse.redirect(`${origin}/login?error=google_not_configured`);
    }

    const redirectUri = `${origin}/api/auth/google/callback`;

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      reqLogger.warn({ status: tokenRes.status }, 'Google token exchange failed');
      return NextResponse.redirect(`${origin}/login?error=google_failed`);
    }

    const tokenData = await tokenRes.json();
    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userInfoRes.ok) {
      reqLogger.warn({ status: userInfoRes.status }, 'Google userinfo fetch failed');
      return NextResponse.redirect(`${origin}/login?error=google_failed`);
    }

    const profile = await userInfoRes.json();
    const email = profile.email?.trim().toLowerCase();
    const name = profile.name?.trim() || email?.split('@')[0] || 'TravelGo User';

    if (!email) {
      return NextResponse.redirect(`${origin}/login?error=google_no_email`);
    }

    await connectToDatabase();
    let user = await User.findOne({ email });

    if (!user) {
      const randomSecret = crypto.randomBytes(24).toString('hex');
      const salt = crypto.randomBytes(16).toString('hex');
      const derived = crypto.scryptSync(randomSecret, salt, 64).toString('hex');
      user = await User.create({
        name,
        email,
        passwordHash: `${salt}:${derived}`,
        profileImage: profile.picture || '',
        role: 'user',
        accountStatus: 'active',
        emailVerified: Boolean(profile.email_verified ?? true),
      });
    } else if (profile.picture && user.profileImage !== profile.picture) {
      user.profileImage = profile.picture;
      user.emailVerified = true;
      await user.save();
    }

    reqLogger.info({ status: 200, userId: user._id }, 'Google OAuth callback completed');

    const sessionPayload = JSON.stringify({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.profileImage || '',
      role: user.role,
      membership: 'TravelGo Member',
    });

    const response = NextResponse.redirect(`${origin}/login?google=success`);
    response.cookies.delete('travelgo_oauth_state');
    response.cookies.set('travelgo_google_session', encodeURIComponent(sessionPayload), {
      httpOnly: false,
      sameSite: 'lax',
      secure: origin.startsWith('https://'),
      path: '/',
      maxAge: 60,
    });

    return response;
  } catch (error) {
    reqLogger.error({ err: error?.message }, 'Google OAuth callback error');
    return NextResponse.redirect(`${origin}/login?error=google_failed`);
  }
}
