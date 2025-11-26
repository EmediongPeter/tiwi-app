'use client';

import { useState, useMemo } from 'react';
import { Token, MOCK_TOKENS } from '@/data/mockTokens';

interface TokenSelectorProps {
  selectedToken?: Token | null;
  onSelectToken: (token: Token) => void;
  tokens?: Token[];
  chainId?: number;
}

export function TokenSelector({
  selectedToken,
  onSelectToken,
  tokens = MOCK_TOKENS,
  chainId,
}: TokenSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTokens = useMemo(() => {
    let result = tokens;

    // Filter by chainId if provided
    if (chainId) {
      result = result.filter((token) => token.chainId === chainId);
    }

    // Filter by search term
    return result.filter(
      (token) =>
        token.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
        token.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        token.address.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [tokens, chainId, searchTerm]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <svg className="absolute left-3 top-3 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search by token name or address"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
        />
      </div>

      <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
        {filteredTokens.map((token) => (
          <button
            key={`${token.chainId}-${token.address}`}
            onClick={() => onSelectToken(token)}
            className={`p-3 rounded-lg border transition-all text-left ${
              selectedToken?.address === token.address && selectedToken?.chainId === token.chainId
                ? 'bg-purple-900 border-purple-500 ring-1 ring-purple-500'
                : 'bg-slate-800 border-slate-700 hover:border-slate-600 hover:bg-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{token.logo}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm">{token.symbol}</p>
                <p className="text-xs text-slate-400 truncate">{token.name}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {filteredTokens.length === 0 && (
        <div className="text-center py-8 text-slate-400">
          <p>No tokens found</p>
        </div>
      )}
    </div>
  );
}
