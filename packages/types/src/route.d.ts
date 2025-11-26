export interface TokenAmount {
    amount: string;
    amountUSD?: string;
    decimals?: number;
    symbol?: string;
    address?: string;
}
export interface NormalizedRoute {
    fromToken: TokenAmount;
    toToken: TokenAmount;
    route?: any;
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
//# sourceMappingURL=route.d.ts.map