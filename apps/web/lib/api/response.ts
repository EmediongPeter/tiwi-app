import { NextResponse } from 'next/server';
import type { TiwiError } from '@tiwi/utils';

/**
 * Success response helper
 */

export function successResponse<T>(data: T, status: number = 200) {
  return NextResponse.json(
    {
      success: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
      },
    },
    { status }
  );
}

/**
 * Error response helper
 */
export function errorResponse(
  error: Error | TiwiError,
  status?: number
) {
  const isTiwiError = 'code' in error && 'statusCode' in error;
  const statusCode = status || (isTiwiError ? error.statusCode : 500);
  const code = isTiwiError ? error.code : 'INTERNAL_ERROR';

  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message: error.message,
        timestamp: new Date().toISOString(),
      },
    },
    { status: statusCode }
  );
}

