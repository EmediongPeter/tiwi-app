'use client';

import { useState } from 'react';
import { Modal } from './Modal';
import { ChainSelector } from './ChainSelector';
import { TokenSelector } from './TokenSelector';
import { Chain, MOCK_CHAINS } from '@/data/mockChains';
import { Token, MOCK_TOKENS } from '@/data/mockTokens';

type SelectorStep = 'chain' | 'token';

interface ChainTokenSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (chain: Chain, token: Token) => void;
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
  const [step, setStep] = useState<SelectorStep>('chain');
  const [tempChain, setTempChain] = useState<Chain | null>(selectedChain || null);

  const handleChainSelect = (chain: Chain) => {
    setTempChain(chain);
    setStep('token');
  };

  const handleTokenSelect = (token: Token) => {
    if (tempChain) {
      onSelect(tempChain, token);
      // Reset state
      setStep('chain');
      setTempChain(null);
      onClose();
    }
  };

  const handleBack = () => {
    if (step === 'token') {
      setStep('chain');
    }
  };

  const handleClose = () => {
    setStep('chain');
    setTempChain(null);
    onClose();
  };

  let title = 'Select Chain & Token';
  if (step === 'chain') {
    title = 'Select Network';
  } else if (step === 'token' && tempChain) {
    title = `Select Token (${tempChain.name})`;
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={title}>
      <div className="space-y-4">
        {step === 'token' && (
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors mb-4"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Networks
          </button>
        )}

        {step === 'chain' && (
          <ChainSelector
            selectedChain={selectedChain}
            onSelectChain={handleChainSelect}
            chains={MOCK_CHAINS}
          />
        )}

        {step === 'token' && tempChain && (
          <TokenSelector
            selectedToken={selectedToken}
            onSelectToken={handleTokenSelect}
            tokens={MOCK_TOKENS}
            chainId={tempChain.id}
          />
        )}
      </div>
    </Modal>
  );
}
