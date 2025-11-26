/**
 * Format a BigNumber string to human-readable format
 */
export declare function formatTokenAmount(amount: string, decimals: number, precision?: number): string;
export declare function patformatTokenAmount(weiAmount: number, decimals: number): string;
/**
 * Format currency value
 */
export declare function formatCurrency(value: string | number, currency?: string, locale?: string): string;
/**
 * Format percentage
 */
export declare function formatPercentage(value: number, decimals?: number): string;
/**
 * Truncate address for display
 */
export declare function truncateAddress(address: string, start?: number, end?: number): string;
/**
 * Validate Ethereum address format
 */
export declare function isValidAddress(address: string): boolean;
/**
 * Convert wei to ether (or similar)
 */
export declare function fromWei(amount: string, decimals?: number): string;
/**
 * Convert ether to wei (or similar)
 */
export declare function toWei(amount: string, decimals?: number): string;
export declare function isInvalidAmount(amount: string): boolean;
export declare function amountToSmallestUnit(amount: string, decimals: number): string;
//# sourceMappingURL=format.d.ts.map