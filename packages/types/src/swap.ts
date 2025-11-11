import { ChainId,CoinKey  } from "@lifi/sdk"

export interface QuoteRequest {
    fromAddress: string,
    fromChain: ChainId,
    toChain: ChainId,
    fromToken: string,
    toToken: string,
    amount: string,
    slippage: number,
}

export interface RouteRequest {
    fromAddress: string;
    toAddress: string;
    fromChainId: ChainId;
    toChainId: ChainId;
    fromTokenAddress: CoinKey;
    toTokenAddress: CoinKey;
    amount: string;
    slippage?: number;
}