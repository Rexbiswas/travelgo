import { hotelService } from '@/modules/hotels/hotel.service';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request, context) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { id } = await context.params;
    const item = await hotelService.getHotelById(id);

    reqLogger.info({ status: 200, hotelId: id }, 'Retrieved hotel');
    return successResponse({
      message: 'Hotel retrieved successfully',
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
    const updated = await hotelService.updateHotel(id, body);

    reqLogger.info({ status: 200, hotelId: id }, 'Updated hotel');
    return successResponse({
      message: 'Hotel updated successfully',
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
    const deleted = await hotelService.deleteHotel(id);

    reqLogger.info({ status: 200, hotelId: id }, 'Deleted hotel');
    return successResponse({
      message: 'Hotel deleted successfully',
      data: deleted,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
