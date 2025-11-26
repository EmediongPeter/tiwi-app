export interface Chain {
  id: number;
  name: string;
  symbol: string;
  logo: string;
}

export const MOCK_CHAINS: Chain[] = [
  {
    id: 1,
    name: 'Ethereum',
    symbol: 'ETH',
    logo: '🔷',
  },
  {
    id: 56,
    name: 'BNB Chain',
    symbol: 'BSC',
    logo: '💛',
  },
  {
    id: 137,
    name: 'Polygon',
    symbol: 'MATIC',
    logo: '💜',
  },
  {
    id: 42161,
    name: 'Arbitrum',
    symbol: 'ARB',
    logo: '🔵',
  },
  {
    id: 8453,
    name: 'Base',
    symbol: 'BASE',
    logo: '⬜',
  },
  {
    id: 81457,
    name: 'Blast',
    symbol: 'BLAST',
    logo: '💛',
  },
  {
    id: 43114,
    name: 'Avalanche',
    symbol: 'AVAX',
    logo: '❤️',
  },
  {
    id: 10,
    name: 'Optimism',
    symbol: 'OP',
    logo: '🔴',
  },
  {
    id: 59144,
    name: 'Linea',
    symbol: 'ETH',
    logo: '💙',
  },
  {
    id: 324,
    name: 'zkSync',
    symbol: 'ETH',
    logo: '⬅️',
  },
  {
    id: 534352,
    name: 'Scroll',
    symbol: 'ETH',
    logo: '📜',
  },
  {
    id: 250,
    name: 'Fantom',
    symbol: 'FTM',
    logo: '👻',
  },
];
