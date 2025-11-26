/**
 * Base error class for TIWI Protocol
 */
export class TiwiError extends Error {
    code;
    statusCode;
    constructor(message, code, statusCode = 500) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.name = 'TiwiError';
        Object.setPrototypeOf(this, TiwiError.prototype);
    }
}
/**
 * Wallet-related errors
 */
export class WalletError extends TiwiError {
    constructor(message, code = 'WALLET_ERROR') {
        super(message, code, 400);
        this.name = 'WalletError';
    }
}
/**
 * Validation errors
 */
export class ValidationError extends TiwiError {
    constructor(message, code = 'VALIDATION_ERROR') {
        super(message, code, 400);
        this.name = 'ValidationError';
    }
}
/**
 * Blockchain-related errors
 */
export class BlockchainError extends TiwiError {
    constructor(message, code = 'BLOCKCHAIN_ERROR') {
        super(message, code, 502);
        this.name = 'BlockchainError';
    }
}
/**
 * Database errors
 */
export class DatabaseError extends TiwiError {
    constructor(message, code = 'DATABASE_ERROR') {
        super(message, code, 500);
        this.name = 'DatabaseError';
    }
}
