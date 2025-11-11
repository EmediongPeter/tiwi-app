/**
 * Format a BigNumber string to human-readable format
 */
export function formatTokenAmount(
  amount: string,
  decimals: number,
  precision: number = 6
): string {
  const num = BigInt(amount);
  const divisor = BigInt(10 ** decimals);
  const whole = num / divisor;
  const remainder = num % divisor;

  if (remainder === BigInt(0)) {
    return whole.toString();
  }

  const remainderStr = remainder.toString().padStart(decimals, '0');
  const trimmed = remainderStr.slice(0, precision).replace(/0+$/, '');
  
  if (trimmed === '') {
    return whole.toString();
  }

  return `${whole}.${trimmed}`;
}

/**
 * Format currency value
 */
export function formatCurrency(
  value: string | number,
  currency: string = 'USD',
  locale: string = 'en-US'
): string {
  const numValue = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numValue);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 2): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Truncate address for display
 */
export function truncateAddress(address: string, start: number = 6, end: number = 4): string {
  if (address.length <= start + end) {
    return address;
  }
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

/**
 * Validate Ethereum address format
 */
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Convert wei to ether (or similar)
 */
export function fromWei(amount: string, decimals: number = 18): string {
  return formatTokenAmount(amount, decimals);
}

/**
 * Convert ether to wei (or similar)
 */
export function toWei(amount: string, decimals: number = 18): string {
  const [whole, fraction = ''] = amount.split('.');
  const paddedFraction = fraction.padEnd(decimals, '0').slice(0, decimals);
  return `${whole}${paddedFraction}`;
}

