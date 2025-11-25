import { createConfig, getQuote as lifiGetQuote, getRoutes as lifiGetRoutes, CoinKey, executeRoute as lifiExecuteRoute, Route } from '@lifi/sdk';
import { findDefaultToken, } from '@lifi/data-types'
import { BlockchainError, normalizeChain, normalizeSlippage } from "@tiwi/utils";
import { NormalizedRoute, QuoteRequest, RouteRequest } from '@tiwi/types';
/**
 * Li.Fi SDK adapter
 * Docs: https://docs.li.fi/
 */

/**
 * @note This adapter is calling all the possible quotes and routes that LiFi has. Then it will then be aggregated with other services if need be in a AggregatorService if paradventure we need to pair Lifi with other aggregators. Then the QuoteService is what will handle getting the quote per usecase. Then for the execution of the swap, the SwapService calls the QuoteService which then uses the quote to execute the swap.
 * AggregatorService gets the best quote, 
 * QuoteService just gets that quote
 * SwapService uses that quote to execute swap
 */


// Initialize LiFi functional SDK once per process
// TODO: get rpc urls that will be used across chains starting with bnb, eth, polygon, solana, arb, opt, etc. That is best practice to avoid li.fi default rpc urls which are rate limited
createConfig({
    integrator: process.env.LIFI_INTEGRATOR || 'tiwi-protocol',
    apiUrl: process.env.LIFI_API_URL || 'https://li.quest/v1',
    apiKey: process.env.LIFI_API_KEY,
});

export class LifiAdapter {
    /**
     * Get same-chain swap quote
     */
    async getQuote({
        fromToken,
        toToken,
        fromAmount,
        slippage = 0.5,
        fromAddress,
        fromChain,
        toChain,
    }: QuoteRequest) {
        try {
            const res = await lifiGetQuote({
                fromAddress,
                fromChain,
                toChain,
                fromToken,
                toToken,
                fromAmount,

                slippage,
                // fee: 0.03, TODO:
                order: "RECOMMENDED",
            });

            console.log("🚀 ~ LifiAdapter ~ getQuote ~ quote:", res)

            return res
        } catch (error) {
            console.log("🚀 ~ LifiAdapter ~ getQuote ~ error:", error)
            throw new BlockchainError(
                `Failed to get LiFi quote: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }

    /**
     * Get prepared transaction for same-chain swap
     * @notice this function only handles swap for one chain which will be upgraded to support multi-chain swaps
     * @dev fromAddress and toAddress are the addresses of the user's wallet
     * @dev fromTokenAddress and toTokenAddress are the addresses of the tokens to swap
     * @dev amount is the amount of tokens to swap
     * @dev slippage is the slippage tolerance
     * @dev fromChainId and toChainId are the chains to swap on. E.g USDT on BSC to BNB on BSC
     */
    /**
    * Get the best route for a swap using LiFi's route finding logic.
    * Handles chain symbol normalization and validation.
    */
    async getRoutes(request: RouteRequest) {
        const {
            fromChain: fromChainInput,
            toChain: toChainInput,
            fromToken,
            toToken,
            fromAddress,
            toAddress = fromAddress, // default toAddress to fromAddress if not provided
            fromAmount,
            slippage,
            order = 'RECOMMENDED',
            integrator,
            referrer,
            fee,
        } = request;

        try {
            // **Step 1: Normalize chains**
            // User sends 'BSC' or 56, we convert to ChainId
            const fromChain = normalizeChain(fromChainInput);
            const toChain = normalizeChain(toChainInput);

            // Validate: ensure they are not null/undefined (normalizeChain throws if invalid, but be explicit)
            if (fromChain == null || toChain == null) {
                throw new Error('Invalid fromChain or toChain');
            }

            // **Step 2: Normalize slippage**
            const normalizedSlippage = normalizeSlippage(slippage);

            // **Step 3: Build LiFi-compatible request**
            const lifiRequest = {
                fromChainId: fromChain,
                toChainId: toChain,
                fromTokenAddress: fromToken,                toTokenAddress: toToken,
                fromAmount,
                fromAddress,
                toAddress,
                order: (order || 'RECOMMENDED') as 'RECOMMENDED' | 'FASTEST' | 'CHEAPEST',
                // Optional parameters
                // TODO: Come back and revisit this. Also check lifi's implementation of fees and also the `getRelayerQuote`
                // ...(normalizedSlippage !== undefined && {
                //   options: {
                //     slippage: normalizedSlippage,
                //     ...(integrator && { integrator }),
                //     ...(referrer && { referrer }),
                //     ...(typeof fee === 'number' && { fee }),
                //   },
                // }),
            };

            console.log('🚀 ~ LifiAdapter ~ getRoutes request:', lifiRequest);

            // **Step 4: Call LiFi SDK**
            const response = await lifiGetRoutes(lifiRequest);

            console.log('🚀 ~ LifiAdapter ~ getRoutes response:', response);

            if (!response || !response.routes || response.routes.length === 0) {
                throw new BlockchainError('No routes available from LiFi');
            }

            if (!response?.routes?.length) {
                throw new BlockchainError('No routes available from LiFi');
            }

            const route = response.routes[0];
            if (
                !route?.fromAmount ||
                !route?.fromToken ||
                !route?.toToken ||
                !route?.steps?.[0]?.toolDetails ||
                !route?.steps[0].estimate
            ) {
                throw new BlockchainError('Malformed LiFi route response: missing essential fields');
            }
            const normalized: NormalizedRoute = {
                route: route,
                fromToken: {
                    amount: route?.fromAmount || '0',
                    amountUSD: route?.fromAmountUSD,
                    decimals: route?.fromToken.decimals,
                    symbol: route?.fromToken.symbol,
                },
                toToken: {
                    amount: route?.toAmount || '0', // rounded to 6 dp
                    amountUSD: route?.toAmountUSD, // rounded to 2 dp
                    symbol: route?.toToken.symbol,
                },
                router: {
                    name: route?.steps[0]?.toolDetails.name || '',
                    logo: route?.steps[0]?.toolDetails.logoURI || '',
                },
                aggregator: 'lifi',
                lifiFees: route?.steps[0]?.estimate.feeCosts?.[0]?.amountUSD || '',
                gasCosts: route?.steps[0]?.estimate.feeCosts?.[0]?.amountUSD || '', // to be divided by 1e18
            };

            return normalized;  // or return response to get all routes
        } catch (error) {
            console.error('🚀 ~ LifiAdapter ~ getRoutes ~ error:', error);
            throw new BlockchainError(
                `Failed to get LiFi routes: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }

    async executeRoute(route: Route) { 
        const executedRoute = await lifiExecuteRoute(route, {
            // Gets called once the route object gets new updates
            updateRouteHook(route) {
                console.log(route)
            },
        })

        return executedRoute
    }
}