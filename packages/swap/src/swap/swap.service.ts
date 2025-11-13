import { executeRoute, Route } from "@lifi/sdk";
// TODO: I am not suppose to even do this. What I am suppose to do is to aggregate those stuffs in AggregatorService, get that result from QuoteService and serve it to SwapService. This is just for testing purposes
// NOTE:  0.005 represents 0.5%)fro slippage


export class SwapService {
   async executeRoutes(route: Route) {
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