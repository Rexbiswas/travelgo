import { destinationService } from '@/modules/destinations/destination.service';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request, context) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { id } = await context.params;
    const item = await destinationService.getDestinationById(id);

    reqLogger.info({ status: 200, destinationId: id }, 'Retrieved destination');
    return successResponse({
      message: 'Destination retrieved successfully',
      data: item,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}

export async function PATCH(request, context) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { id } = await context.params;
    const body = await request.json();
    const updated = await destinationService.updateDestination(id, body);

    reqLogger.info({ status: 200, destinationId: id }, 'Updated destination');
    return successResponse({
      message: 'Destination updated successfully',
      data: updated,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}

export async function DELETE(request, context) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { id } = await context.params;
    const deleted = await destinationService.deleteDestination(id);

    reqLogger.info({ status: 200, destinationId: id }, 'Deleted destination');
    return successResponse({
      message: 'Destination deleted successfully',
      data: deleted,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
