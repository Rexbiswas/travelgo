import { bookingService } from '@/modules/bookings/booking.service';
import { searchParamsToObject } from '@/lib/validation/common';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { searchParams } = new URL(request.url);
    const result = await bookingService.listBookings(searchParamsToObject(searchParams));

    reqLogger.info({ status: 200, total: result.total }, 'Listed bookings');
    return successResponse({
      message: 'Bookings retrieved successfully',
      data: result.items,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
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
    const booking = await bookingService.createBooking(body);

    reqLogger.info(
      { status: 201, bookingReference: booking.bookingReference },
      'Created booking record'
    );
    return successResponse({
      message: 'Booking request recorded successfully',
      data: booking,
      status: 201,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
