import { ChainId } from "@lifi/sdk";
export declare function normalizeSlippage(input?: number | string): number | undefined;
/**
 * Normalize chain input (number or string symbol) to ChainId.
 * Throws if chain is invalid.
 */
export declare function normalizeChain(input: number | string): ChainId;
//# sourceMappingURL=normalize.d.ts.map