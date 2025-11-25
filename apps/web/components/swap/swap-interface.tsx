'use client';

import { useSwapContext } from '@/context/SwapContext';
import { useRoute } from '@/hooks/useRoute';
import { useDebouncedValue } from '@/hooks/useDebounced';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { ChainId, CoinKey } from '@lifi/sdk';
import type { Address, Chain } from 'viem'
import { createWalletClient, http } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { optimism } from 'viem/chains'
import { amountToSmallestUnit } from '@tiwi/utils';
import { useAccount } from 'wagmi';

interface SwapInterfaceProps {
  walletAddress?: string;
}

export default function SwapInterface({ walletAddress }: SwapInterfaceProps) {
  const { state, dispatch } = useSwapContext();
  const { status } = useAccount()

  // Local UI states
  const [localToAmount, setLocalToAmount] = useState('');
  const [isTypingTo, setIsTypingTo] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    // reverse-quote not implemented yet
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

  return (
    <div className="swap-container">
      <div className="swap-card">
        {/* Header */}
        <div className="swap-header">
          <h2>Swap</h2>
          <button
            className="settings-button"
            onClick={() => setShowSettings(!showSettings)}
            aria-label="Settings"
          >
            ⚙️
          </button>
        </div>

        {/* Quick status */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <small>Slippage: {state.slippage ?? 0.5}%</small>
          <small>{loading ? 'Fetching route…' : 'Ready'}</small>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className="settings-panel">
            <div className="settings-row">
              <label>Slippage Tolerance</label>
              <div className="slippage-options">
                {[0.1, 0.5, 1.0].map((val) => (
                  <button
                    key={val}
                    className={state.slippage === val ? 'active' : ''}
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
                />
              </div>
            </div>
          </div>
        )}

        {/* From Token Input */}
        <div className="token-input">
          <div className="token-input-header">
            <span className="label">Sell</span>
            {fromToken?.balance && (
              <span className="balance">
                Balance: {parseFloat(fromToken.balance).toFixed(4)}
              </span>
            )}
          </div>
          <div className="token-input-body">
            <div className="amount-section">
              <input
                type="number"
                value={fromAmount}
                onChange={(e) => handleFromAmountChange(e.target.value)}
                placeholder="0"
                className="amount-input"
              />
              <div className="currency-value">{fromAmount ? formatCurrency(fromAmount) : '$0.00'}</div>
            </div>
            <div className="token-selector">
              <button
                className="token-button"
                onClick={() =>
                  dispatch({
                    type: 'setFromToken',
                    payload: fromToken,
                  })
                }
              >
                {fromToken?.symbol ?? 'TOKEN'} ▼
              </button>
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
        <div className="swap-direction">
          <button
            className="swap-button"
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
          >
            ⇅
          </button>
        </div>

        {/* To Token Input */}
        <div className="token-input">
          <div className="token-input-header">
            <span className="label">Buy</span>
            {toToken?.balance && (
              <span className="balance">{parseFloat(toToken.balance).toFixed(4)}</span>
            )}
          </div>
          <div className="token-input-body">
            <div className="amount-section">
              <input
                type="number"
                value={computedToAmount}
                onChange={(e) => handleToAmountChange(e.target.value)}
                placeholder="0"
                className="amount-input"
                disabled={loading}
              />
              <div className="currency-value">{computedToAmount ? formatCurrency(computedToAmount) : '$0.00'}</div>
            </div>
            <div className="token-selector">
              <button
                className="token-button"
                onClick={() =>
                  dispatch({
                    type: 'setToToken',
                    payload: toToken,
                  })
                }
              >
                {toToken?.symbol ?? 'TOKEN'} ▼
              </button>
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
          className="swap-action-button"
          disabled={!fromAmount || loading || !normalizedRoute || parseFloat(fromAmount) <= 0}
        >
          {loading
            ? 'Fetching quote...'
            : status !== 'connected'
              ? 'Connect Wallet'
              : 'Swap'}
        </button>

        {/* Info Text */}
        <div className="info-text">
          Buy and sell crypto on multiple networks including Ethereum, BSC, and Polygon.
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
        .swap-container {
          max-width: 480px;
          margin: 2rem auto;
          padding: 0 1rem;
        }

        .swap-card {
          background: var(--background);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .swap-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .swap-header h2 {
          font-size: 24px;
          font-weight: 600;
          margin: 0;
        }

        .settings-button {
          background: transparent;
          border: none;
          font-size: 20px;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
          transition: background 0.2s;
        }

        .settings-button:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .settings-panel {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 20px;
        }

        .settings-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .settings-row label {
          font-size: 14px;
          font-weight: 500;
        }

        .slippage-options {
          display: flex;
          gap: 8px;
        }

        .slippage-options button,
        .slippage-options input {
          padding: 6px 12px;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          background: transparent;
          color: var(--foreground);
          font-size: 14px;
          cursor: pointer;
          width: 60px;
        }

        .slippage-options button.active {
          background: rgba(99, 102, 241, 0.2);
          border-color: rgba(99, 102, 241, 0.5);
        }

        .slippage-options input {
          width: 80px;
          cursor: text;
        }

        .token-input {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 16px;
          padding: 16px;
          margin-bottom: 12px;
        }

        .token-input-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          font-size: 14px;
        }

        .token-input-header .label {
          font-weight: 500;
          color: rgba(255, 255, 255, 0.7);
        }

        .token-input-header .balance {
          color: rgba(255, 255, 255, 0.6);
        }

        .token-input-body {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .amount-section {
          flex: 1;
        }

        .amount-input {
          width: 100%;
          background: transparent;
          border: none;
          color: var(--foreground);
          font-size: 28px;
          font-weight: 600;
          outline: none;
          margin-bottom: 4px;
        }

        .amount-input::placeholder {
          color: rgba(255, 255, 255, 0.3);
        }

        .currency-value {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.6);
        }

        .token-selector {
          margin-left: 12px;
        }

        .token-button {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          padding: 8px 16px;
          color: var(--foreground);
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .token-button:hover {
          background: rgba(255, 255, 255, 0.15);
        }

        .percentage-buttons {
          display: flex;
          gap: 8px;
          margin-top: 8px;
        }

        .percentage-buttons button {
          padding: 4px 12px;
          background: rgba(99, 102, 241, 0.2);
          border: 1px solid rgba(99, 102, 241, 0.3);
          border-radius: 6px;
          color: rgba(99, 102, 241, 1);
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .percentage-buttons button:hover {
          background: rgba(99, 102, 241, 0.3);
        }

        .swap-direction {
          display: flex;
          justify-content: center;
          margin: -8px 0;
          position: relative;
          z-index: 1;
        }

        .swap-button {
          background: rgba(255, 255, 255, 0.1);
          border: 2px solid var(--background);
          border-radius: 50%;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .swap-button:hover {
          background: rgba(255, 255, 255, 0.15);
          transform: rotate(180deg);
        }

        .quote-details {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 16px;
          margin: 16px 0;
          font-size: 14px;
        }

        .quote-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          color: rgba(255, 255, 255, 0.7);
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
          background: rgba(239, 68, 68, 0.2);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 8px;
          padding: 12px;
          margin: 16px 0;
          color: #fca5a5;
          font-size: 14px;
        }

        .swap-action-button {
          width: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border: none;
          border-radius: 12px;
          padding: 16px;
          color: white;
          font-size: 18px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          margin-top: 16px;
        }

        .swap-action-button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 16px rgba(102, 126, 234, 0.4);
        }

        .swap-action-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .info-text {
          text-align: center;
          font-size: 12px;
          color: rgba(255, 255, 255, 0.5);
          margin-top: 16px;
        }

        .chart-container {
          margin-top: 2rem;
          background: var(--background);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 20px;
          padding: 24px;
          min-height: 400px;
        }

        .chart-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 400px;
          color: rgba(255, 255, 255, 0.5);
        }

        .chart-placeholder p {
          margin: 8px 0;
        }

        .chart-note {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.3);
        }

        @media (max-width: 640px) {
          .swap-container {
            padding: 0 0.5rem;
          }

          .swap-card {
            padding: 16px;
          }

          .amount-input {
            font-size: 24px;
          }
        }
      `}</style>
    </div>
  );
}