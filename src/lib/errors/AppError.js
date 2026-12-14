import { ZodError } from 'zod';
import logger from '@/lib/logger';
import { errorResponse } from '@/lib/responses/apiResponse';

export class AppError extends Error {
  constructor(message, statusCode = 500, errors = []) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed', errors = []) {
    super(message, 400, errors);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Requested resource not found') {
    super(message, 404);
  }
}

export class DuplicateError extends AppError {
  constructor(message = 'Resource already exists', errors = []) {
    super(message, 409, errors);
  }
}

export class DatabaseConnectionError extends AppError {
  constructor(message = 'Database service is currently unavailable') {
    super(message, 503);
  }
}

export class InternalServerError extends AppError {
  constructor(message = 'An unexpected server error occurred') {
    super(message, 500);
  }
}

/**
 * Centralized error mapper for Next.js Route Handlers.
 * Never leaks stack traces, database credentials, or internal details.
 */
export function handleApiError(error, { reqLogger = logger, correlationId } = {}) {
  // 1. Zod Validation Error
  if (error instanceof ZodError) {
    const formatted = error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
    reqLogger.warn({ correlationId, errType: 'ZodError', errors: formatted }, 'Request validation failed');
    return errorResponse({
      message: 'Validation failed',
      errors: formatted,
      status: 400,
      correlationId,
    });
  }

  // 2. Operational AppError
  if (error instanceof AppError) {
    reqLogger.warn(
      { correlationId, errType: error.name, statusCode: error.statusCode },
      error.message
    );
    return errorResponse({
      message: error.message,
      errors: error.errors || [],
      status: error.statusCode,
      correlationId,
    });
  }

  // 3. Mongoose Duplicate Key Error (E11000)
  if (error?.code === 11000) {
    const fields = Object.keys(error.keyPattern || error.keyValue || {});
    const formatted = fields.map((f) => ({
      field: f,
      message: `${f} already exists`,
    }));
    reqLogger.warn({ correlationId, errType: 'DuplicateKeyError', fields }, 'Duplicate record conflict');
    return errorResponse({
      message: 'Duplicate record conflict',
      errors: formatted,
      status: 409,
      correlationId,
    });
  }

  // 4. Mongoose ValidationError
  if (error?.name === 'ValidationError' && error?.errors) {
    const formatted = Object.values(error.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    reqLogger.warn({ correlationId, errType: 'MongooseValidationError' }, 'Model validation failed');
    return errorResponse({
      message: 'Validation failed',
      errors: formatted,
      status: 400,
      correlationId,
    });
  }

  // 5. Mongoose CastError (malformed ObjectId)
  if (error?.name === 'CastError') {
    reqLogger.warn({ correlationId, errType: 'CastError', path: error.path }, 'Invalid identifier format');
    return errorResponse({
      message: 'Invalid identifier format',
      errors: [{ field: error.path || 'id', message: 'Malformed identifier' }],
      status: 400,
      correlationId,
    });
  }

  // 6. Invalid JSON body syntax
  if (error instanceof SyntaxError && error.message?.includes('JSON')) {
    return errorResponse({
      message: 'Malformed JSON request payload',
      errors: [{ field: 'body', message: 'Request body must be valid JSON' }],
      status: 400,
      correlationId,
    });
  }

  // 7. Unhandled Internal Error (sanitized public message)
  reqLogger.error(
    { correlationId, errName: error?.name, errMessage: error?.message },
    'Unhandled API error'
  );
  return errorResponse({
    message: 'An unexpected server error occurred',
    errors: [],
    status: 500,
    correlationId,
  });
}
