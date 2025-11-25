// apps/web/app/api/v1/swap/quote/route.ts
import { NextRequest } from 'next/server';
import { successResponse, errorResponse } from '@/lib/api/response';
import { RouteService } from '@tiwi/swap';
import { QuoteRequestSchema } from '@tiwi/types';
import { normalizeSlippage, normalizeChain } from '@tiwi/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = QuoteRequestSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(new Error('Invalid request: ' + parsed.error.message), 400);
    }
    const req = parsed.data;

    // Normalize fields for adapters:
    const slippage = normalizeSlippage(req.slippage); // decimal e.g. 0.005
    const fromChain = normalizeChain(req.fromChain);
    const toChain = normalizeChain(req.toChain);

    // Prepare adapter-agnostic request. Use domain-level QuoteRequest type
    const serviceRequest = {
      ...req,
      slippage,
      fromChain,
      toChain,
    };

    const quoteService = new RouteService();
    const quote = await quoteService.getQuote(serviceRequest);

    // Optionally: normalize LiFi response to a Quote DTO before returning
    return successResponse(quote);
  } catch (err) {
    return errorResponse(err instanceof Error ? err : new Error('Unknown error'));
  }
}