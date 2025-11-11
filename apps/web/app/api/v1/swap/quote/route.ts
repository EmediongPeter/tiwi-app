import { NextRequest } from 'next/server';
import { SwapService } from '@tiwi/swap';
import { successResponse, errorResponse } from '@/lib/api/response';
import type { QuoteRequest } from '@tiwi/types';
import { getUserId } from '@/lib/api/middleware-helpers';

export async function POST(request: NextRequest) {
  try {
    // const userId = getUserId(request);
    // if (!userId) {
    //   return errorResponse(new Error('Unauthorized'), 401);
    // }

    const body = await request.json() as QuoteRequest;

    if (!body.fromChain || !body.toChain || !body.fromToken || !body.toToken || !body.amount) {
      return errorResponse(
        new Error('Missing required fields: fromChain, toChain, fromToken, toToken, amount'),
        400
      );
    }

    const swapService = new SwapService();
    const quote = await swapService.getQuote(body);

    return successResponse(quote);

  } catch (error) {
    return errorResponse(error instanceof Error ? error : new Error('Unknown error'));
  }
}
