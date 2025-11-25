import { BlockchainError } from "@tiwi/utils";
import { QuoteRequest, RouteRequest } from "@tiwi/types";
import { LifiAdapter } from "./lifi";

export class AggregatorService {
    /**
  * Get best route from all available aggregators
  */
    async getBestQuote(request: QuoteRequest)
    // :  Promise<QuoteResponse & { source: string }> 
    {
        const { fromChain, toChain } = request;

        // // For Phase 1, only same-chain swaps
        // if (fromChain !== toChain) {
        //     throw new Error('Cross-chain swaps not yet implemented');
        // }

        // // const quotes: Array<QuoteResponse & { source: string }> = [];

        // // Try LiFi
        try {
            const lifi = new LifiAdapter();
            const quote = await lifi.getQuote(request);

            return quote
        } catch (error) {
            console.warn('LiFi quote failed:', error);
        }

        // Try other aggregators here...
        // if (quotes.length === 0) {
        //   throw new BlockchainError('No quotes available from any source');
        // }

        // return bestQuote
    }

    async getBestRoute(request: RouteRequest) {
        try {
            // For now, just use LiFi. Later, compare multiple aggregators.
            const lifi = new LifiAdapter();
            const route = await lifi.getRoutes(request);

            return route
        } catch (error) {
            console.warn('LiFi quote failed:', error);
        }
    }
}