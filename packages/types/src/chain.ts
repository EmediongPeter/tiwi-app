import { ChainId } from "@lifi/sdk";

export const CHAIN_SYMBOLS: Record<string, ChainId> = {
  'ETH': ChainId.ETH,
  'ETHEREUM': ChainId.ETH,
  'POLYGON': ChainId.POL,
  'POL': ChainId.POL,
  'BSC': ChainId.BSC,
  'BNBCHAIN': ChainId.BSC,
  'ARBITRUM': ChainId.ARB,
  'ARB': ChainId.ARB,
  'OPTIMISM': ChainId.OPT,
  'OPT': ChainId.OPT,
  // ... add all your supported chains
};