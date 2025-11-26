'use client';

import { useState, useMemo } from 'react';
import { Chain, MOCK_CHAINS } from '@/data/mockChains';

interface ChainSelectorProps {
  selectedChain?: Chain | null;
  onSelectChain: (chain: Chain) => void;
  chains?: Chain[];
}

export function ChainSelector({ selectedChain, onSelectChain, chains = MOCK_CHAINS }: ChainSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredChains = useMemo(
    () =>
      chains.filter(
        (chain) =>
          chain.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          chain.symbol.toLowerCase().includes(searchTerm.toLowerCase())
      ),
    [chains, searchTerm]
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <svg className="absolute left-3 top-3 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search network"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
        {filteredChains.map((chain) => (
          <button
            key={chain.id}
            onClick={() => onSelectChain(chain)}
            className={`p-4 rounded-lg border transition-all text-left ${
              selectedChain?.id === chain.id
                ? 'bg-purple-900 border-purple-500 ring-1 ring-purple-500'
                : 'bg-slate-800 border-slate-700 hover:border-slate-600 hover:bg-slate-700'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{chain.logo}</span>
              <div className="flex-1">
                <p className="font-semibold text-white text-sm">{chain.name}</p>
                <p className="text-xs text-slate-400">{chain.symbol}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {filteredChains.length === 0 && (
        <div className="text-center py-8 text-slate-400">
          <p>No networks found</p>
        </div>
      )}
    </div>
  );
}
