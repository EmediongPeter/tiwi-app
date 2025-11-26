'use client';

import { useCallback, useMemo } from 'react';
import { Modal } from './Modal';
import { ChainSelector } from './ChainSelector';
import { TokenSelector } from './TokenSelector';
import { Chain, MOCK_CHAINS } from '@/data/mockChains';
import { Token, MOCK_TOKENS } from '@/data/mockTokens';

interface ChainTokenSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (chain: Chain | null, token: Token) => void;
  selectedChain?: Chain | null;
  selectedToken?: Token | null;
}

export function ChainTokenSelectorModal({
  isOpen,
  onClose,
  onSelect,
  selectedChain,
  selectedToken,
}: ChainTokenSelectorModalProps) {
  const handleChainSelect = useCallback(
    (chain: Chain | null) => {
      // Chain selection just updates the chain, doesn't close modal
      // User still needs to select a token
    },
    []
  );

  const handleTokenSelect = useCallback(
    (token: Token) => {
      // Token selection triggers the full selection and closes modal
      // If no chain selected, use the token's native chain
      const chainToSelect = selectedChain || MOCK_CHAINS.find((c) => c.id === token.chainId) || null;
      onSelect(chainToSelect, token);
      onClose();
    },
    [selectedChain, onClose, onSelect]
  );

  // Filter tokens based on selected chain
  const displayTokens = useMemo(() => {
    if (!selectedChain) {
      // Show all tokens if no chain selected (All Networks)
      return MOCK_TOKENS;
    }
    // Show only tokens for selected chain
    return MOCK_TOKENS.filter((token) => token.chainId === selectedChain.id);
  }, [selectedChain]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Exchange from"
      showBackButton={false}
    >
      <div className="flex h-full gap-6 p-6">
        {/* Left Column - Token Selector */}
        <div className="flex-1 flex flex-col min-w-0">
          <TokenSelector
            selectedToken={selectedToken}
            onSelectToken={handleTokenSelect}
            tokens={displayTokens}
            chainId={selectedChain ? selectedChain.id : undefined}
          />
        </div>

        {/* Divider */}
        <div className="w-px bg-slate-700" />

        {/* Right Column - Chain Selector */}
        <div className="flex-1 flex flex-col min-w-0">
          <ChainSelector
            selectedChain={selectedChain}
            onSelectChain={handleChainSelect}
            chains={MOCK_CHAINS}
          />
        </div>
      </div>
    </Modal>
  );
}
