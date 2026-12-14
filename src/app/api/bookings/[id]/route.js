import { bookingService } from '@/modules/bookings/booking.service';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request, context) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { id } = await context.params;
    const booking = await bookingService.getBookingById(id);

    reqLogger.info({ status: 200, bookingId: id }, 'Retrieved booking');
    return successResponse({
      message: 'Booking retrieved successfully',
      data: booking,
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
    const updated = await bookingService.updateBooking(id, body);

    reqLogger.info({ status: 200, bookingId: id }, 'Updated booking');
    return successResponse({
      message: 'Booking updated successfully',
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
    const deleted = await bookingService.deleteBooking(id);

    reqLogger.info({ status: 200, bookingId: id }, 'Deleted booking');
    return successResponse({
      message: 'Booking deleted successfully',
      data: deleted,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
