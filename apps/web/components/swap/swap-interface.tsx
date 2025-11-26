'use client';

import { useSwapContext } from '@/context/SwapContext';
import { useTheme } from '@/context/ThemeContext';
import { useRoute } from '@/hooks/useRoute';
import { useDebouncedValue } from '@/hooks/useDebounced';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { ChainId, CoinKey } from '@lifi/sdk';
import type { Address, Chain } from 'viem'
import { createWalletClient, http } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { optimism } from 'viem/chains'
import { amountToSmallestUnit } from '@tiwi/utils';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { ChainTokenSelectorModal } from '@/components/modal/ChainTokenSelectorModal';
import { SelectorButton } from '@/components/modal/SelectorButton';
import { Chain as UIChain } from '@/data/mockChains';
import { Token as UIToken } from '@/data/mockTokens';

interface SwapInterfaceProps {
  walletAddress?: string;
}

export default function SwapInterface({ walletAddress }: SwapInterfaceProps) {
  const { state, dispatch } = useSwapContext();
  const { status } = useAccount()
  const { connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { theme, toggleTheme } = useTheme();

  // Local UI states
  const [localToAmount, setLocalToAmount] = useState('');
  const [isTypingTo, setIsTypingTo] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showFromModal, setShowFromModal] = useState(false);
  const [showToModal, setShowToModal] = useState(false);
  const [selectedFromChain, setSelectedFromChain] = useState<UIChain | null>(null);
  const [selectedToChain, setSelectedToChain] = useState<UIChain | null>(null);

  // Tokens and amounts
  const fromToken = state.fromToken!;
  const toToken = state.toToken!;
  const fromAmount = state.fromAmount ?? '';

  const debouncedFromAmount = useDebouncedValue(amountToSmallestUnit(fromAmount, fromToken.decimals!), 300);
  console.log("🚀 ~ SwapInterface ~ debouncedFromAmount:", debouncedFromAmount)

  // Memoized payload for route query
  const payload = useMemo(
    () => ({
      fromChain: fromToken?.chainId ?? 1,
      toChain: toToken?.chainId ?? fromToken?.chainId ?? 1,
      fromToken: fromToken?.address ?? '',
      toToken: toToken?.address ?? '',
      fromAddress: state.userAddress ?? '',
      toAddress: state.userAddress ?? '',
      fromAmount: debouncedFromAmount,
      slippage: state.slippage,
    }),
    [
      fromToken?.chainId,
      toToken?.chainId,
      fromToken?.address,
      toToken?.address,
      state.userAddress,
      debouncedFromAmount,
      state.slippage,
    ]
  );

  const { data: normalizedRoute, isFetching, isLoading, error: routeError } = useRoute(payload);
  console.log("🚀 ~ SwapInterface ~ normalizedRoute:", normalizedRoute)

  const loading = Boolean(isFetching || isLoading);

  // Compute displayed toAmount
  const computedToAmount =
    isTypingTo && localToAmount
      ? localToAmount
      : normalizedRoute?.data?.toToken?.amountUSD ?? '';

  // Update localToAmount when route changes and user isn't typing to input
  useEffect(() => {
    if (!isTypingTo && normalizedRoute?.toToken?.amount != null) {
      setLocalToAmount(String(normalizedRoute.toToken.amount));
    }
  }, [normalizedRoute, isTypingTo]);

  // Handlers
  const handleFromAmountChange = useCallback(
    (value: string) => {
      dispatch({ type: 'setFromAmount', payload: value });
      setIsTypingTo(false);
    },
    [dispatch]
  );

  const handleToAmountChange = useCallback((value: string) => {
    setLocalToAmount(value);
    setIsTypingTo(true);
  }, []);

  const handleSetPercentage = useCallback(
    (percent: number) => {
      if (fromToken?.balance) {
        const balance = parseFloat(fromToken.balance);
        const amount = (balance * percent).toString();
        dispatch({ type: 'setFromAmount', payload: amount });
        setIsTypingTo(false);
      }
    },
    [fromToken, dispatch]
  );

  const handleSlippageSelect = useCallback(
    (val: number) => dispatch({ type: 'setSlippage', payload: val }),
    [dispatch]
  );

  const formatCurrency = (amount: string) => {
    const num = parseFloat(amount);
    if (isNaN(num)) return '$0.00';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  };

  const exchangeRate =
    normalizedRoute && normalizedRoute.toToken && fromAmount && parseFloat(fromAmount) > 0
      ? (parseFloat(normalizedRoute.toToken.amount) / parseFloat(fromAmount)).toFixed(6)
      : null;

  const handleWalletClick = () => {
    if (status === 'connected') {
      disconnect();
    }
  };

  const handleFromChainTokenSelect = useCallback(
    (chain: UIChain | null, token: UIToken) => {
      setSelectedFromChain(chain);
      dispatch({
        type: 'setFromToken',
        payload: {
          name: token.name,
          symbol: token.symbol,
          logoURI: token.logo,
          chainId: token.chainId,
          address: token.address,
          decimals: token.decimals,
        },
      });
      setShowFromModal(false);
    },
    [dispatch]
  );

  const handleToChainTokenSelect = useCallback(
    (chain: UIChain | null, token: UIToken) => {
      setSelectedToChain(chain);
      dispatch({
        type: 'setToToken',
        payload: {
          name: token.name,
          symbol: token.symbol,
          logoURI: token.logo,
          chainId: token.chainId,
          address: token.address,
          decimals: token.decimals,
        },
      });
      setShowToModal(false);
    },
    [dispatch]
  );

  return (
    <div className="swap-wrapper max-w-xl px-4 mx-auto mr-auto ml-auto justify-center">
      <div className="swap-widget mx-auto">
        {/* Header with Connect Wallet Button and Settings */}
        <div className="widget-header">
          <div className="header-top">
            <h2 className="widget-title">Exchange</h2>
            <div className="header-actions">
              <button 
                className="settings-icon-btn" 
                onClick={() => setShowSettings(!showSettings)}
                title="Settings"
                aria-label="Open settings"
              >
                ⚙️
              </button>
              <button className="connect-wallet-btn" onClick={handleWalletClick}>
                {status === 'connected' ? 'Disconnect' : 'Connect wallet'}
                <span className="wallet-icon">📱</span>
              </button>
            </div>
          </div>
        </div>

        {/* Settings Modal */}
        {showSettings && (
          <div className="settings-overlay">
            <div className="settings-modal">
              <div className="settings-header">
                <h3>Settings</h3>
                <button 
                  className="close-btn"
                  onClick={() => setShowSettings(false)}
                  aria-label="Close settings"
                >
                  ✕
                </button>
              </div>

              <div className="settings-content">
                {/* Slippage Tolerance */}
                <div className="settings-section">
                  <label className="settings-label">Slippage Tolerance</label>
                  <div className="slippage-options">
                    {[0.1, 0.5, 1.0].map((val) => (
                      <button
                        key={val}
                        className={`slippage-btn ${state.slippage === val ? 'active' : ''}`}
                        onClick={() => handleSlippageSelect(val)}
                      >
                        {val}%
                      </button>
                    ))}
                    <input
                      type="number"
                      value={state.slippage ?? 0.5}
                      onChange={(e) => handleSlippageSelect(parseFloat(e.target.value) || 0)}
                      min="0"
                      max="50"
                      step="0.1"
                      placeholder="Custom"
                      className="slippage-input"
                    />
                  </div>
                </div>

                {/* Appearance / Theme */}
                <div className="settings-section">
                  <label className="settings-label">Appearance</label>
                  <div className="theme-options">
                    <button
                      className={`theme-btn ${theme === 'dark' ? 'active' : ''}`}
                      onClick={() => toggleTheme('dark')}
                    >
                      <span className="theme-icon">🌙</span>
                      <span>Dark</span>
                    </button>
                    <button
                      className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                      onClick={() => toggleTheme('light')}
                    >
                      <span className="theme-icon">☀️</span>
                      <span>Light</span>
                    </button>
                    <button
                      className={`theme-btn ${theme === 'light' ? 'active' : ''}`}
                      // onClick={() => toggleTheme('light')}
                      disabled
                    >
                      <span className="theme-icon">💻</span>
                      <span>System</span>
                    </button>
                  </div>
                </div>

                {/* Advanced Preferences */}
                <div className="settings-section">
                  <label className="settings-label">Advanced</label>
                  <div className="advanced-options">
                    <div className="preference-item">
                      <span className="preference-title">Route Optimization</span>
                      <span className="preference-value">Enabled</span>
                    </div>
                    <div className="preference-item">
                      <span className="preference-title">Multi-hop Routes</span>
                      <span className="preference-value">Enabled</span>
                    </div>
                    <div className="preference-item">
                      <span className="preference-title">Gas Optimization</span>
                      <span className="preference-value">Standard</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* From Token Input */}
        <div className="token-input-section">
          <label className="section-label">From</label>
          <div className="token-input-box">
            <div className="token-selector-group">
              <SelectorButton
                selectedChain={selectedFromChain}
                selectedToken={fromToken}
                onClick={() => setShowFromModal(true)}
              />
            </div>
            <div className="amount-input-group">
              <input
                type="number"
                value={fromAmount}
                onChange={(e) => handleFromAmountChange(e.target.value)}
                placeholder="0"
                className="amount-input-field"
              />
              <div className="currency-display">{fromAmount ? formatCurrency(fromAmount) : '$0.00'}</div>
            </div>
          </div>
          {fromToken?.balance && (
            <div className="percentage-buttons">
              <button onClick={() => handleSetPercentage(0.25)}>25%</button>
              <button onClick={() => handleSetPercentage(0.5)}>50%</button>
              <button onClick={() => handleSetPercentage(1)}>MAX</button>
            </div>
          )}
        </div>

        {/* Swap Direction Button */}
        <div className="swap-direction-container">
          <button
            className="swap-toggle-btn"
            onClick={() => {
              const a = state.fromToken;
              const b = state.toToken;
              dispatch({ type: 'setFromToken', payload: b });
              dispatch({ type: 'setToToken', payload: a });
              dispatch({ type: 'setFromAmount', payload: '' });
              setLocalToAmount('');
              setIsTypingTo(false);
            }}
            aria-label="Switch tokens"
            title="Swap tokens"
          >
            ⇅
          </button>
        </div>

        {/* To Token Input */}
        <div className="token-input-section">
          <label className="section-label">To</label>
          <div className="token-input-box">
            <div className="token-selector-group">
              <SelectorButton
                selectedChain={selectedToChain}
                selectedToken={toToken}
                onClick={() => setShowToModal(true)}
              />
            </div>
            <div className="amount-input-group">
              <input
                type="number"
                value={computedToAmount}
                onChange={(e) => handleToAmountChange(e.target.value)}
                placeholder="0"
                className="amount-input-field"
                disabled={loading}
              />
              <div className="currency-display">{computedToAmount ? formatCurrency(computedToAmount) : '$0.00'}</div>
            </div>
          </div>
        </div>

        {/* Chain Token Selector Modals */}
        <ChainTokenSelectorModal
          isOpen={showFromModal}
          onClose={() => setShowFromModal(false)}
          onSelect={handleFromChainTokenSelect}
          selectedChain={selectedFromChain}
          selectedToken={fromToken}
        />

        <ChainTokenSelectorModal
          isOpen={showToModal}
          onClose={() => setShowToModal(false)}
          onSelect={handleToChainTokenSelect}
          selectedChain={selectedToChain}
          selectedToken={toToken}
        />

        {/* Send Amount Section */}
        <div className="send-section">
          <label className="send-label">Send</label>
          <div className="send-amount-box">
            <div className="send-display">
              <span className="send-amount">{fromAmount || '0'}</span>
              <span className="send-currency">${fromAmount ? formatCurrency(fromAmount) : '0.00'}</span>
            </div>
          </div>
        </div>

        {/* Quote / Route Details */}
        {normalizedRoute && (
          <div className="quote-details">
            <div className="quote-row">
              <span>Exchange Rate</span>
              <span>
                1 {fromToken?.symbol} = {exchangeRate ?? '—'} {toToken?.symbol}
              </span>
            </div>
            <div className="quote-row">
              <span>Price Impact</span>
              <span className={(normalizedRoute as any).priceImpact > 1 ? 'warning' : ''}>
                {(normalizedRoute as any).priceImpact ? `${((normalizedRoute as any).priceImpact).toFixed(2)}%` : '—'}
              </span>
            </div>
            <div className="quote-row">
              <span>Route</span>
              <span className="route-info">
                {((normalizedRoute as any).routeRaw?.steps || []).map((step: any, i: number) => (
                  <span key={i}>
                    {step?.tool || step?.dex || 'unknown'}
                    {i < (((normalizedRoute as any).routeRaw?.steps?.length ?? 0) - 1) && ' → '}
                  </span>
                ))}
              </span>
            </div>
            <div className="quote-row">
              <span>Estimated Gas</span>
              <span>{(normalizedRoute as any).estimatedGas ?? '—'}</span>
            </div>
            <div className="quote-row">
              <span>Aggregator</span>
              <span>{(normalizedRoute as any).aggregator ?? 'lifi'}</span>
            </div>
          </div>
        )}

        {/* Errors */}
        {routeError && <div className="error-message">{String(routeError)}</div>}
        {error && <div className="error-message">{String(error)}</div>}

        {/* Action Button */}
        <button
          className="action-button"
          disabled={!fromAmount || loading || !normalizedRoute || parseFloat(fromAmount) <= 0}
        >
          {loading
            ? 'Fetching quote...'
            : status !== 'connected'
              ? 'Connect Wallet'
              : 'Send'}
        </button>

        {/* Powered by LI.FI Footer */}
        <div className="widget-footer">
          Powered by LI.FI
        </div>
      </div>

      {/* Chart Placeholder */}
      <div className="chart-container">
        <div className="chart-placeholder">
          <p>TradingView Chart</p>
          <p className="chart-note">Chart integration coming soon</p>
        </div>
      </div>

      <style jsx>{`
        .swap-wrapper {
          max-width: 520px;
          margin: 2rem auto;
          padding: 0 1rem;
        }

        .swap-widget {
          background: var(--card);
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          transition: background 0.3s ease, box-shadow 0.3s ease;
        }

        .widget-header {
          margin-bottom: 24px;
        }

        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .widget-title {
          font-size: 28px;
          font-weight: 700;
          margin: 0;
          color: var(--foreground);
          letter-spacing: -0.5px;
          transition: color 0.3s ease;
        }

        .header-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .settings-icon-btn {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          cursor: pointer;
          transition: all 0.2s;
          color: var(--foreground);
        }

        .settings-icon-btn:hover {
          background: var(--input);
          border-color: rgba(255, 255, 255, 0.15);
          transform: rotate(20deg);
        }

        .connect-wallet-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 10px;
          padding: 12px 20px;
          color: #ffffff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .connect-wallet-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
        }

        .wallet-icon {
          font-size: 16px;
        }

        /* Settings Modal */
        .settings-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        .settings-modal {
          background: var(--card);
          border-radius: 16px;
          padding: 24px;
          max-width: 500px;
          width: 90%;
          max-height: 80vh;
          overflow-y: auto;
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.4);
          animation: slideUp 0.3s ease;
          color: var(--foreground);
          transition: background 0.3s ease;
        }

        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .settings-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          border-bottom: 1px solid var(--border);
          padding-bottom: 16px;
        }

        .settings-header h3 {
          font-size: 20px;
          font-weight: 700;
          margin: 0;
        }

        .close-btn {
          background: transparent;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: var(--foreground);
          transition: all 0.2s;
          padding: 0;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .close-btn:hover {
          transform: rotate(90deg);
        }

        .settings-content {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .settings-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .settings-label {
          font-size: 14px;
          font-weight: 600;
          color: var(--foreground);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .slippage-options {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .slippage-btn,
        .slippage-input {
          padding: 8px 12px;
          border: 1px solid var(--border);
          border-radius: 8px;
          background: var(--input);
          color: var(--foreground);
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .slippage-btn.active {
          background: rgba(102, 126, 234, 0.3);
          border-color: rgba(102, 126, 234, 0.6);
        }

        .slippage-input {
          cursor: text;
          width: 80px;
        }

        .theme-options {
          display: flex;
          gap: 12px;
        }

        .theme-btn {
          flex: 1;
          background: var(--input);
          border: 2px solid var(--border);
          border-radius: 10px;
          padding: 12px;
          color: var(--foreground);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
        }

        .theme-btn.active {
          background: rgba(102, 126, 234, 0.3);
          border-color: #667eea;
        }

        .theme-btn:hover {
          border-color: #667eea;
        }

        .theme-icon {
          font-size: 16px;
        }

        .advanced-options {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .preference-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: var(--input);
          border-radius: 8px;
          border: 1px solid var(--border);
        }

        .preference-title {
          font-size: 13px;
          font-weight: 500;
          color: var(--foreground);
        }

        .preference-value {
          font-size: 12px;
          color: var(--muted-foreground);
          font-weight: 500;
        }

        .token-input-section {
          margin-bottom: 16px;
        }

        .section-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: var(--foreground);
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          transition: color 0.3s ease;
        }

        .token-input-box {
          background: var(--secondary);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          transition: all 0.2s;
        }

        .token-input-box:hover {
          border-color: rgba(102, 126, 234, 0.5);
          background: var(--input);
        }

        .token-input-box:focus-within {
          border-color: rgba(102, 126, 234, 0.7);
        }

        .token-selector-group {
          display: flex;
          gap: 8px;
        }

        .chain-token-selector {
          flex: 1;
          background: var(--input);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 12px 14px;
          color: var(--muted-foreground);
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          transition: all 0.2s;
        }

        .chain-token-selector:hover {
          background: rgba(102, 126, 234, 0.15);
          border-color: rgba(102, 126, 234, 0.5);
        }

        .placeholder-text {
          flex: 1;
          text-align: left;
        }

        .selector-icon {
          font-size: 12px;
          opacity: 0.7;
        }

        .amount-input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .amount-input-field {
          background: transparent;
          border: none;
          color: var(--foreground);
          font-size: 32px;
          font-weight: 700;
          outline: none;
          padding: 0;
          width: 100%;
          transition: color 0.3s ease;
        }

        .amount-input-field::placeholder {
          color: rgba(255, 255, 255, 0.2);
        }

        .amount-input-field:disabled {
          opacity: 0.6;
        }

        .currency-display {
          font-size: 13px;
          color: var(--muted-foreground);
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .percentage-buttons {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }

        .percentage-buttons button {
          padding: 6px 12px;
          background: rgba(102, 126, 234, 0.15);
          border: 1px solid rgba(102, 126, 234, 0.3);
          border-radius: 6px;
          color: rgba(102, 126, 234, 0.9);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .percentage-buttons button:hover {
          background: rgba(102, 126, 234, 0.25);
          border-color: rgba(102, 126, 234, 0.5);
        }

        .swap-direction-container {
          display: flex;
          justify-content: center;
          margin: 12px 0;
          position: relative;
          z-index: 2;
        }

        .swap-toggle-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: 3px solid var(--card);
          border-radius: 50%;
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          cursor: pointer;
          transition: all 0.2s;
          color: #ffffff;
          font-weight: 600;
        }

        .swap-toggle-btn:hover {
          transform: rotate(180deg) translateY(-2px);
          box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
        }

        .send-section {
          margin: 20px 0 24px 0;
        }

        .send-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: var(--foreground);
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          transition: color 0.3s ease;
        }

        .send-amount-box {
          background: var(--secondary);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.2s;
        }

        .send-display {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .send-amount {
          font-size: 24px;
          font-weight: 700;
          color: var(--foreground);
          transition: color 0.3s ease;
        }

        .send-currency {
          font-size: 13px;
          color: var(--muted-foreground);
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .quote-details {
          background: var(--input);
          border-radius: 12px;
          padding: 16px;
          margin: 20px 0;
          font-size: 13px;
          border: 1px solid var(--border);
        }

        .quote-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          color: var(--foreground);
          transition: color 0.3s ease;
        }

        .quote-row:last-child {
          margin-bottom: 0;
        }

        .quote-row .warning {
          color: #f59e0b;
        }

        .route-info {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          font-weight: 500;
        }

        .error-message {
          background: rgba(239, 68, 68, 0.15);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          padding: 12px;
          margin: 16px 0;
          color: #fca5a5;
          font-size: 13px;
        }

        .action-button {
          width: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 12px;
          padding: 16px;
          color: #ffffff;
          font-size: 16px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: 20px;
          letter-spacing: 0.3px;
        }

        .action-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(102, 126, 234, 0.4);
        }

        .action-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .widget-footer {
          text-align: center;
          font-size: 12px;
          color: var(--muted-foreground);
          margin-top: 16px;
          font-weight: 500;
          transition: color 0.3s ease;
        }

        .chart-container {
          margin-top: 2rem;
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 16px;
          padding: 24px;
          min-height: 400px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
          transition: background 0.3s ease, box-shadow 0.3s ease;
        }

        .chart-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 400px;
          color: var(--muted-foreground);
          transition: color 0.3s ease;
        }

        .chart-placeholder p {
          margin: 8px 0;
        }

        .chart-note {
          font-size: 12px;
          color: var(--muted-foreground);
        }

        @media (max-width: 640px) {
          .swap-wrapper {
            padding: 0 1rem;
          }

          .swap-widget {
            padding: 16px;
          }

          .widget-title {
            font-size: 24px;
          }

          .header-top {
            gap: 12px;
          }

          .header-actions {
            gap: 8px;
          }

          .connect-wallet-btn {
            padding: 10px 16px;
            font-size: 12px;
          }

          .settings-icon-btn {
            width: 36px;
            height: 36px;
            font-size: 16px;
          }

          .amount-input-field {
            font-size: 24px;
          }

          .send-amount {
            font-size: 20px;
          }

          .action-button {
            font-size: 14px;
            padding: 14px;
          }

          .settings-modal {
            width: 95%;
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}
