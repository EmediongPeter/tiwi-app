import { z } from 'zod';

export const IntegratorRegex = /^[A-Za-z0-9_.-]{1,23}$/;

export const QuoteRequestSchema = z.object({
  fromChain: z.union([z.number(), z.string()]),
  fromToken: z.string().min(1),
  fromAddress: z.string().min(1),
  fromAmount: z.string().min(1),

  toChain: z.union([z.number(), z.string()]),
  toToken: z.string().min(1),
  toAddress: z.string().optional(),

  order: z.string().optional(),
  // Accept number or numeric string; we'll coerce to number later
  slippage: z.union([z.number(), z.string()]).optional(),
  integrator: z.string().regex(IntegratorRegex).optional(),
  referrer: z.string().optional(),
  fee: z.union([z.number(), z.string()]).optional(),
});

export type QuoteRequest = z.infer<typeof QuoteRequestSchema>;

/** RouteRequest is similar; adapt fields if you need tx-specific fields */
export const RouteRequestSchema = z.object({
  // Required
  fromChain: z.union([z.number(), z.string()]),      // e.g., 1, 'ETH', 'ethereum'
  toChain: z.union([z.number(), z.string()]),
  fromToken: z.string().min(1),                       // token address
  toToken: z.string().min(1),
  fromAddress: z.string().min(1),                     // user's wallet
  toAddress: z.string().optional().default(''),      // defaults to fromAddress if not provided
  fromAmount: z.string().min(1),                      //TODO: WRITE A FUNCTION THAT FORMATS THE AMOUNT A USER PUTS TO THE EQUIVALENT DECIMAL VALUE OF THAT TOKEN. FOR EG. BNB IS 18 DECIMALS AND SO ON in smallest units (wei)

  // Optional
  slippage: z.union([z.number(), z.string()]).optional(),
  order: z.string().optional(),                       // 'RECOMMENDED', 'FASTEST', 'CHEAPEST'
  integrator: z.string().optional(),
  referrer: z.string().optional(),
  fee: z.union([z.number(), z.string()]).optional(),
});
export type RouteRequest = z.infer<typeof RouteRequestSchema>;