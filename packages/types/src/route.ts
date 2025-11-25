// packages/types/src/quote.ts
export interface TokenAmount {
  amount: string;            // raw amount in smallest units
  amountUSD?: string;  // human-readable (e.g. 1.234)
  decimals?: number;
  symbol?: string;
  address?: string;
}
export interface NormalizedRoute {
  fromToken: TokenAmount;
  toToken: TokenAmount;
  route?: any; // keep generic for now
  priceImpact?: number;
  estimatedGas?: string;
  router?: RouterDetails;
  aggregator: string;
  lifiFees: string;
  gasCosts: string;
}

export interface RouterDetails {
  name: string;
  logo: string;
}