import { NextRequest } from 'next/server';
import { RouteService } from '@tiwi/swap';
import { RouteRequest, RouteRequestSchema } from '@tiwi/types';
import { successResponse, errorResponse } from '@/lib/api/response';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as RouteRequest;
    console.log("🚀 ~ POST ~ body:", body)

    // Validate request shape
    const parsed = RouteRequestSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        new Error(`Validation error: ${parsed.error.message}`),
        400
      );
    }

    const routeService = new RouteService();
    // RouteService should now call aggregatorService.getBestRoute(parsed.data)
    // which internally calls LifiAdapter.getRoutes()
    const route = await routeService.getRoute(parsed.data);

    return successResponse({
      data: route,
      success: true,
    });
  } catch (error) {
    console.error('Quote API error:', error);
    return errorResponse(
      error instanceof Error ? error : new Error('Unknown error')
    );
  }
}