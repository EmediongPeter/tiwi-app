'use client';

import { Chain } from '@/data/mockChains';
import { Token } from '@/data/mockTokens';

interface SelectorButtonProps {
  selectedChain?: Chain | null;
  selectedToken?: Token | null;
  onClick: () => void;
  label?: string;
}

export function SelectorButton({
  selectedChain,
  selectedToken,
  onClick,
  label = 'Select Chain and Token',
}: SelectorButtonProps) {
  const hasSelection = selectedToken;
  const chainName = selectedChain?.name || 'All Networks';

  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3 rounded-lg border transition-all text-left flex items-center justify-between gap-3 ${
        hasSelection
          ? 'bg-slate-800 border-slate-700 hover:border-slate-600 hover:bg-slate-700'
          : 'bg-slate-800 border-slate-700 hover:border-purple-500 hover:bg-slate-700'
      }`}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {hasSelection ? (
          <>
            <span className="text-2xl flex-shrink-0">{selectedToken?.logo}</span>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white text-sm">{selectedToken?.symbol}</p>
              <p className="text-xs text-slate-400">{chainName}</p>
            </div>
          </>
        ) : (
          <span className="text-slate-400 text-sm">{label}</span>
        )}
      </div>
      <svg className="w-5 h-5 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    </button>
  );
}
