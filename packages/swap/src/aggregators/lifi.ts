import { createConfig, getQuote as lifiGetQuote, getRoutes as lifiGetRoutes, ChainId, CoinKey, } from '@lifi/sdk';
import { findDefaultToken, } from '@lifi/data-types'
import { BlockchainError } from "@tiwi/utils";
import { QuoteRequest, RouteRequest } from '@tiwi/types';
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
        amount,
        slippage = 0.5,
        fromAddress,
        fromChain,
        toChain,
    }: QuoteRequest) {
        try {
            const quote = await lifiGetQuote({
                fromAddress,
                fromChain,
                toChain,
                fromToken,
                toToken,
                fromAmount: amount,

                slippage,
                // fee: 0.03, TODO:
                order: "RECOMMENDED",
            });

            console.log("🚀 ~ LifiAdapter ~ getQuote ~ quote:", quote)
            return quote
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
    async getRoutes/*getSwapTransaction*/({
        fromAddress,
        toAddress,
        fromChainId,
        toChainId,
        fromTokenAddress,
        toTokenAddress,
        amount,
        slippage = 0.5
    }: RouteRequest) {
        console.log("🚀 ~ LiFiAdapter ~ getSwapTransaction", { fromAddress, toAddress, fromChainId, toChainId, fromTokenAddress, toTokenAddress, amount, slippage })

        try {
            const { routes } = await lifiGetRoutes({
                toAddress,
                fromAddress,
                fromChainId,
                toChainId,
                fromTokenAddress: findDefaultToken(fromTokenAddress, fromChainId).address, /*TODO: get from default token findDefaultToken(CoinKey.USDC, ChainId.OPT).address*/
                toTokenAddress: findDefaultToken(toTokenAddress, toChainId).address,
                fromAmount: amount,
                options: {
                    slippage: slippage / 100,
                    order: 'RECOMMENDED',
                    // fee: 0.03,
                },
            });
            console.log("🚀 ~ LiFiAdapter ~ getSwapTransaction ~ routes:", routes)

            if (!routes?.length) {
                throw new BlockchainError('No LiFi routes available');
            }

            // Prepare the first step's transaction request
            const route = routes[0];
            if (!route) {
                throw new BlockchainError('No LiFi routes available');
            }
            const step = route.steps?.[0];
            console.log("🚀 ~ LiFiAdapter ~ getSwapTransaction ~ step:", step)
            const { transactionRequest } = step || {};
            console.log("🚀 ~ LiFiAdapter ~ getSwapTransaction ~ transactionRequest:", transactionRequest)
            if (!transactionRequest?.to || !transactionRequest?.data) {
                throw new BlockchainError('Invalid LiFi transaction request');
            }

            return {
                to: transactionRequest.to,
                data: transactionRequest.data,
                value: (transactionRequest.value ?? '0').toString(),
                gas: transactionRequest.gasLimit ? transactionRequest.gasLimit.toString() : undefined,
                gasPrice: (transactionRequest.gasPrice as string) || undefined,
            };
        } catch (error) {
            throw new BlockchainError(
                `Failed to get LiFi swap transaction: ${error instanceof Error ? error.message : 'Unknown error'}`
            );
        }
    }
}