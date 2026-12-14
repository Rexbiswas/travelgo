import { destinationService } from '@/modules/destinations/destination.service';
import { searchParamsToObject } from '@/lib/validation/common';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { searchParams } = new URL(request.url);
    const result = await destinationService.listDestinations(searchParamsToObject(searchParams));

    reqLogger.info({ status: 200, total: result.total, source: result.source }, 'Listed destinations');
    return successResponse({
      message: 'Destinations retrieved successfully',
      data: result.items,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        source: result.source,
      },
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}

export async function POST(request) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const body = await request.json();
    const created = await destinationService.createDestination(body);

    reqLogger.info({ status: 201, slug: created.slug }, 'Created destination');
    return successResponse({
      message: 'Destination created successfully',
      data: created,
      status: 201,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
