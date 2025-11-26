export interface Token {
  symbol: string;
  name: string;
  logo: string;
  address: string;
  decimals: number;
  chainId: number;
}

export const MOCK_TOKENS: Token[] = [
  {
    symbol: 'USDT',
    name: 'Tether',
    logo: '💚',
    address: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    decimals: 6,
    chainId: 1,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    logo: '🔷',
    address: '0x0000000000000000000000000000000000000000',
    decimals: 18,
    chainId: 1,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    logo: '🔵',
    address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    decimals: 6,
    chainId: 1,
  },
  {
    symbol: 'DAI',
    name: 'Dai Stablecoin',
    logo: '🟡',
    address: '0x6B175474E89094C44Da98b954EedeAC495271d0F',
    decimals: 18,
    chainId: 1,
  },
  {
    symbol: 'WBTC',
    name: 'Wrapped Bitcoin',
    logo: '🟠',
    address: '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599',
    decimals: 8,
    chainId: 1,
  },
  {
    symbol: 'LINK',
    name: 'Chainlink',
    logo: '🔗',
    address: '0x514910771af9ca656af840dff83e8264ecf986ca',
    decimals: 18,
    chainId: 1,
  },
  {
    symbol: 'UNI',
    name: 'Uniswap',
    logo: '🌈',
    address: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
    decimals: 18,
    chainId: 1,
  },
  {
    symbol: 'AAVE',
    name: 'Aave',
    logo: '👻',
    address: '0x7Fc66500c84A76Ad7e9c93437E434122A1f15F7e',
    decimals: 18,
    chainId: 1,
  },
  {
    symbol: 'MATIC',
    name: 'Polygon',
    logo: '💜',
    address: '0x7D1AfA7B718fb893dB30A3aBc0Cfc608AaCfeBB0',
    decimals: 18,
    chainId: 1,
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    logo: '💛',
    address: '0xB8c77482e45F1F44dE1745F52C74426C631bDD52',
    decimals: 18,
    chainId: 1,
  },
  {
    symbol: 'USDT',
    name: 'Tether',
    logo: '💚',
    address: '0x55d398326f99059fF775485246999027B3197955',
    decimals: 18,
    chainId: 56,
  },
  {
    symbol: 'USDC',
    name: 'USD Coin',
    logo: '🔵',
    address: '0x8ac76a51cc950d9822d68b83fe1ad97b32cd580d',
    decimals: 18,
    chainId: 56,
  },
  {
    symbol: 'BNB',
    name: 'BNB',
    logo: '💛',
    address: '0x0000000000000000000000000000000000000000',
    decimals: 18,
    chainId: 56,
  },
  {
    symbol: 'BUSD',
    name: 'BUSD',
    logo: '🟡',
    address: '0xe9e7cea3dedca5984780efc47f603819cdb879da',
    decimals: 18,
    chainId: 56,
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    logo: '🔷',
    address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
    decimals: 18,
    chainId: 56,
  },
  {
    symbol: 'CAKE',
    name: 'PancakeSwap',
    logo: '🎂',
    address: '0x0e09fabb73bd3ade0a17ecc321fd13a19e81ce82',
    decimals: 18,
    chainId: 56,
  },
];
