import { NextRequest } from 'next/server';
import { SwapService } from '@tiwi/swap';
import { successResponse, errorResponse } from '@/lib/api/response';
import {Route} from "@lifi/sdk"

export async function POST(request: NextRequest) {
  try {
    // const userId = getUserId(request);
    // if (!userId) {
    //   return errorResponse(new Error('Unauthorized'), 401);
    // }

    const body = await request.json() as Route;

    // if (!body.fromChainId || !body.toChainId || !body.fromTokenSymbol || !body.toTokenSymbol || !body.amount) {
    //   return errorResponse(
    //     new Error('Missing required fields: fromChain, toChain, fromToken, toToken, amount'),
    //     400
    //   );
    // }

    const swapService = new SwapService();
    const quote = await swapService.executeRoutes(body);

    return successResponse(quote);

  } catch (error) {
    return errorResponse(error instanceof Error ? error : new Error('Unknown error'));
  }
}
