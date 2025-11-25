// hooks/useRoute.ts
import { useQuery } from "@tanstack/react-query";
import { RouteRequestSchema, RouteRequest } from "@tiwi/types";

const API_ROUTE = "/api/v1/swap/route";
const REFETCH_AFTER_ONE_MINUTE = 60_000;

async function fetchRoute(payload: RouteRequest, signal?: AbortSignal) {
  const res = await fetch(API_ROUTE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok) throw new Error(await res.text());
  const json = await res.json();
  return json.data;
}

/**
 * Platform-agnostic: accepts a payload (not reading app context).
 * The queryFn uses the provided abort signal for cancellation.
 */
export function useRoute(payload?: RouteRequest) {
  
  const enabled = Boolean(
    payload &&
      payload.fromChain &&
      payload.toChain &&
      payload.fromToken &&
      payload.toToken &&
      payload.fromAmount
  );
  console.log("🚀 ~ useRoute ~ enabled:", enabled)

  const query = useQuery({
    queryKey: [
      "routes",
      payload?.fromChain,
      payload?.toChain,
      payload?.fromToken,
      payload?.toToken,
      payload?.fromAmount,
      payload?.slippage,
    ],
    // React Query provides { signal } to the queryFn; use it for fetch cancellation
    queryFn: async ({ signal }) => {
      // runtime validation
      const parsed = RouteRequestSchema.safeParse(payload);
      if (!parsed.success) throw new Error(parsed.error.message);

      return fetchRoute(parsed.data, signal);
    },
    enabled,
    staleTime: REFETCH_AFTER_ONE_MINUTE,
    refetchOnWindowFocus: false,
    retry: 1,
    // keep previous data while fetching new again (optional)
    // keepPreviousData: true,
  });

  return query;
}
