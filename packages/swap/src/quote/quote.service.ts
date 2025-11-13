import { QuoteRequest, RouteRequest } from '@tiwi/types';
import { AggregatorService } from "../aggregators";

export class QuoteService {
     private aggregatorService: AggregatorService;

    constructor() {
        this.aggregatorService = new AggregatorService();
    }
    async getQuote(request: QuoteRequest)
    // : Promise<QuoteResponse> 
    {
        return await this.aggregatorService.getBestQuote(request);
    }

    async getRoute(request: RouteRequest) {
        return await this.aggregatorService.getBestRoute(request);
    }
}