/**
 * Base error class for TIWI Protocol
 */
export class TiwiError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'TiwiError';
    Object.setPrototypeOf(this, TiwiError.prototype);
  }
}

/**
 * Wallet-related errors
 */
export class WalletError extends TiwiError {
  constructor(message: string, code: string = 'WALLET_ERROR') {
    super(message, code, 400);
    this.name = 'WalletError';
  }
}

/**
 * Validation errors
 */
export class ValidationError extends TiwiError {
  constructor(message: string, code: string = 'VALIDATION_ERROR') {
    super(message, code, 400);
    this.name = 'ValidationError';
  }
}

/**
 * Blockchain-related errors
 */
export class BlockchainError extends TiwiError {
  constructor(message: string, code: string = 'BLOCKCHAIN_ERROR') {
    super(message, code, 502);
    this.name = 'BlockchainError';
  }
}

/**
 * Database errors
 */
export class DatabaseError extends TiwiError {
  constructor(message: string, code: string = 'DATABASE_ERROR') {
    super(message, code, 500);
    this.name = 'DatabaseError';
  }
}

