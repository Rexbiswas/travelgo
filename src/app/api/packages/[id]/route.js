import { packageService } from '@/modules/packages/package.service';
import { successResponse } from '@/lib/responses/apiResponse';
import { handleApiError } from '@/lib/errors/AppError';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request, context) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  try {
    const { id } = await context.params;
    const item = await packageService.getPackageById(id);

    reqLogger.info({ status: 200, packageId: id }, 'Retrieved package');
    return successResponse({
      message: 'Package retrieved successfully',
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
    const updated = await packageService.updatePackage(id, body);

    reqLogger.info({ status: 200, packageId: id }, 'Updated package');
    return successResponse({
      message: 'Package updated successfully',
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
    const deleted = await packageService.deletePackage(id);

    reqLogger.info({ status: 200, packageId: id }, 'Deleted package');
    return successResponse({
      message: 'Package deleted successfully',
      data: deleted,
    });
  } catch (error) {
    return handleApiError(error, { reqLogger, correlationId });
  }
}
