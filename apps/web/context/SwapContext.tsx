import { ChainId, CoinKey } from '@lifi/sdk';
import React, { createContext, useContext, useReducer } from 'react';

export type TokenInfo = {
  address?: string;
  symbol: string;
  decimals?: number;
  logoURI?: string;
  chainId?: number;
  name?: string;
};

export type SwapState = {
  fromToken?: TokenInfo;
  toToken?: TokenInfo;
  fromAmount?: string; // string to hold bigint-like amounts
  slippage?: number;
  userAddress?: string;

};

type Action =
  | { type: 'setFromToken'; payload?: TokenInfo }
  | { type: 'setToToken'; payload?: TokenInfo }
  | { type: 'setFromAmount'; payload?: string }
  | { type: 'setSlippage'; payload?: number }
  | { type: 'setUserAddress'; payload?: string | undefined }
  | { type: 'reset' };

const initialState: SwapState = {
  fromAmount: "",
  fromToken: {
    name: 'BNB',
    symbol: CoinKey.BNB,
    logoURI:
      'https://assets.coingecko.com/coins/images/825/small/binance-coin-logo.png?1547034615',
    chainId: ChainId.BSC,
    address: '0x0000000000000000000000000000000000000000',
    decimals: 18,
  },
  toToken: {
    name: 'USD Coin',
    symbol: CoinKey.USDC,
    logoURI:
      'https://assets.coingecko.com/coins/images/68750/thumb/IMG_20250828_030101_084.jpg?1756452305',
    chainId: ChainId.BSC,
    address: '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d',
    decimals: 18,
  },
  slippage: 0.5,
  userAddress: '0x51b447552d8251bDAb197212312901706Aa36271',
};
/**toToken: {
    name: 'TIWI CAT',
    symbol: 'TWC',
    logoURI:
      'https://assets.coingecko.com/coins/images/68750/thumb/IMG_20250828_030101_084.jpg?1756452305',
    chainId: ChainId.BSC,
    address: '0xda1060158f7d593667cce0a15db346bb3ffb3596',
    decimals: 9,
  }, */
// const initialState: SwapState = {
//   fromAmount: "0x51b447552d8251bDAb197212312901706Aa36271",
//   fromToken: undefined,
//   toToken: undefined,
//   slippage: 0.5,
//   userAddress: '',
// };

function reducer(state: SwapState, action: Action): SwapState {
  switch (action.type) {
    case 'setFromToken':
      return { ...state, fromToken: action.payload };
    case 'setToToken':
      return { ...state, toToken: action.payload };
    case 'setFromAmount':
      return { ...state, fromAmount: action.payload };
    case 'setSlippage':
      return { ...state, slippage: action.payload };
    case 'setUserAddress':
      return { ...state, userAddress: action.payload };
    case 'reset':
      return initialState;
    default:
      return state;
  }
}

const SwapContext = createContext<
  { state: SwapState; dispatch: React.Dispatch<Action> } | undefined
>(undefined);

export const SwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <SwapContext.Provider value={{ state, dispatch }}>{children}</SwapContext.Provider>;
};

export function useSwapContext() {
  const ctx = useContext(SwapContext);
  if (!ctx) throw new Error('useSwapContext must be used within SwapProvider');
  return ctx;
}