import { connectToDatabase, getConnectionStatus } from '@/lib/database/mongodb';
import { isDatabaseConfigured } from '@/lib/config/env';
import { successResponse } from '@/lib/responses/apiResponse';
import { createCorrelationId, getRequestLogger } from '@/lib/logger';

export async function GET(request) {
  const correlationId = createCorrelationId();
  const reqLogger = getRequestLogger(request, correlationId);

  let dbStatus = getConnectionStatus();
  if (isDatabaseConfigured() && dbStatus.readyState !== 1) {
    try {
      await connectToDatabase();
      dbStatus = getConnectionStatus();
    } catch {
      dbStatus = getConnectionStatus();
    }
  }

  reqLogger.info({ dbStatus: dbStatus.status, configured: dbStatus.configured }, 'Health check');

  return successResponse({
    message: 'TravelGo API is healthy',
    data: {
      service: 'travelgo-api',
      uptimeSeconds: Math.round(process.uptime()),
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
}
