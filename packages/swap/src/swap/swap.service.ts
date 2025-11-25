import { executeRoute, Route } from "@lifi/sdk";
// TODO: I am not suppose to even do this. What I am suppose to do is to aggregate those stuffs in AggregatorService, get that result from QuoteService and serve it to SwapService. This is just for testing purposes
// NOTE:  0.005 represents 0.5%)fro slippage


export class SwapService {

    // TODO: for now it is just the execute route for lifi. when we will be adding other aggregators and dexes to execute the route that will be based on the if conditions but also the right metadata must be sent to the right aggregator or dex
    // NOTE: How will this map to the contract I will be writing, User input → getRoutes → Route object (complete) → executeRoute directly → executeRoute will have to determine which dex/aggregator to call so I could have external functions which are more gas efficient like executeWithLifi, executeWith1inch, etc rather than having if conditions within one giant function and also we will use modifier since the logic of relayer, gas fees, staking will be the same

    // TODO: Near future there'll be a check that checks which aggregator used, which will be gotten from getRoutes and checked here so we send the right route to the right aggregator/dex
    async executeRoutes(route: Route, aggregator?: string) {
        // if aggregator == 'lifi'
        const executedRoute = await executeRoute(route, {
            // Gets called once the route object gets new updates
            updateRouteHook(route) {
                console.log(route)
            },
        })

        return executedRoute
    }
    // apply quotes
}