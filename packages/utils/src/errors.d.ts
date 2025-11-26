/**
 * Base error class for TIWI Protocol
 */
export declare class TiwiError extends Error {
    code: string;
    statusCode: number;
    constructor(message: string, code: string, statusCode?: number);
}
/**
 * Wallet-related errors
 */
export declare class WalletError extends TiwiError {
    constructor(message: string, code?: string);
}
/**
 * Validation errors
 */
export declare class ValidationError extends TiwiError {
    constructor(message: string, code?: string);
}
/**
 * Blockchain-related errors
 */
export declare class BlockchainError extends TiwiError {
    constructor(message: string, code?: string);
}
/**
 * Database errors
 */
export declare class DatabaseError extends TiwiError {
    constructor(message: string, code?: string);
}
//# sourceMappingURL=errors.d.ts.map