import { ChainId, LiFiErrorCode } from "@lifi/sdk";
import { AggregatorService, LifiAdapter } from "../aggregators";
import { RouteRequest } from '@tiwi/types';
// TODO: I am not suppose to even do this. What I am suppose to do is to aggregate those stuffs in AggregatorService, get that result from QuoteService and serve it to SwapService. This is just for testing purposes
// NOTE:  0.005 represents 0.5%)fro slippage

export interface LifiQuoteRequest {
    fromToken: string,
    toToken: string,
    amount: string,
    slippage: number,
    fromAddress: string,
    fromChain: ChainId,
    toChain: ChainId,
}

export class SwapService {
    private aggregatorService: AggregatorService;

    constructor() {
        this.aggregatorService = new AggregatorService();
    }
    async getQuote(request: LifiQuoteRequest)
    // : Promise<QuoteResponse> 
    {
        return await this.aggregatorService.getBestQuote(request);
    }

    async executeQuotes(){}
    // apply quotes
}