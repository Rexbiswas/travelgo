import pino from 'pino';
import crypto from 'crypto';

const logLevel = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'test' ? 'silent' : 'info');

const logger = pino({
  level: logLevel,
  base: {
    service: 'travelgo-api',
    env: process.env.NODE_ENV || 'development',
  },
  redact: {
    paths: [
      'password',
      'passwordHash',
      'token',
      'accessToken',
      'refreshToken',
      'authorization',
      'cookie',
      'MONGODB_URI',
      '*.password',
      '*.passwordHash',
      '*.token',
      '*.authorization',
      'headers.authorization',
      'headers.cookie',
    ],
    censor: '[REDACTED]',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function createCorrelationId() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getRequestLogger(request, correlationId = createCorrelationId()) {
  const url = request?.url ? new URL(request.url) : null;
  return logger.child({
    correlationId,
    method: request?.method || 'UNKNOWN',
    path: url?.pathname || 'UNKNOWN',
  });
}

export default logger;
