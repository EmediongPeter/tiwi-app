import { z } from 'zod';
export declare const IntegratorRegex: RegExp;
export declare const QuoteRequestSchema: z.ZodObject<{
    fromChain: z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>;
    fromToken: z.ZodString;
    fromAddress: z.ZodString;
    fromAmount: z.ZodString;
    toChain: z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>;
    toToken: z.ZodString;
    toAddress: z.ZodOptional<z.ZodString>;
    order: z.ZodOptional<z.ZodString>;
    slippage: z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>>;
    integrator: z.ZodOptional<z.ZodString>;
    referrer: z.ZodOptional<z.ZodString>;
    fee: z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>>;
}, z.core.$strip>;
export type QuoteRequest = z.infer<typeof QuoteRequestSchema>;
/** RouteRequest is similar; adapt fields if you need tx-specific fields */
export declare const RouteRequestSchema: z.ZodObject<{
    fromChain: z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>;
    toChain: z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>;
    fromToken: z.ZodString;
    toToken: z.ZodString;
    fromAddress: z.ZodString;
    toAddress: z.ZodDefault<z.ZodOptional<z.ZodString>>;
    fromAmount: z.ZodString;
    slippage: z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>>;
    order: z.ZodOptional<z.ZodString>;
    integrator: z.ZodOptional<z.ZodString>;
    referrer: z.ZodOptional<z.ZodString>;
    fee: z.ZodOptional<z.ZodUnion<readonly [z.ZodNumber, z.ZodString]>>;
}, z.core.$strip>;
export type RouteRequest = z.infer<typeof RouteRequestSchema>;
//# sourceMappingURL=swap.d.ts.map