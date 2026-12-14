import { NextResponse } from 'next/server';

/**
 * Standard TravelGo API Success Response
 */
export function successResponse({
  data = null,
  message = 'Request completed successfully',
  status = 200,
  meta = undefined,
}) {
  const payload = {
    success: true,
    message,
    data,
  };

  if (meta !== undefined) {
    payload.meta = meta;
  }

  return NextResponse.json(payload, { status });
}

/**
 * Standard TravelGo API Error Response
 */
export function errorResponse({
  message = 'Invalid request',
  errors = [],
  status = 400,
  correlationId = undefined,
}) {
  const payload = {
    success: false,
    message,
    errors,
  };

  if (correlationId) {
    payload.correlationId = correlationId;
  }

  return NextResponse.json(payload, { status });
}
