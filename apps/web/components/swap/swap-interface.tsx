'use client';

import { useState, useEffect, useCallback } from 'react';
// import type { QuoteResponse } from '@tiwi/types';

interface Token {
  address: string;
  symbol: string;
  name: string;
  balance?: string;
  balanceUsd?: string;
}

interface SwapInterfaceProps {
  walletAddress?: string;
}

export default function SwapInterface({ walletAddress }: SwapInterfaceProps) {
  
  const [fromToken, setFromToken] = useState<Token>({
    address: '0x0000000000000000000000000000000000000000',
    symbol: 'ETH',
    name: 'Ethereum',
  });
  const [toToken, setToToken] = useState<Token>({
    address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    symbol: 'USDC',
    name: 'USD Coin',
  });

  // Amounts
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [isTypingTo, setIsTypingTo] = useState(false);

  // Settings
  const [slippage, setSlippage] = useState(0.5);
  const [showSettings, setShowSettings] = useState(false);

  // Quote data
  // const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quote, setQuote] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Chain selection (simplified - using ethereum for now)
  const chain = 'ethereum';

  // Fetch quote when amounts change
  const fetchQuote = useCallback(async () => {
    if (!fromAmount || parseFloat(fromAmount) <= 0) {
      setQuote(null);
      setToAmount('');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Convert amount to wei (assuming 18 decimals for simplicity)
      const amountWei = (parseFloat(fromAmount) * 1e18).toString();
      console.log("🚀 ~ SwapInterface ~ amountWei:", amountWei)
      
      const response = await fetch('/api/v1/swap/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromChain: chain,
          toChain: chain,
          fromToken: fromToken.address,
          toToken: toToken.address,
          amount: amountWei,
          slippageTolerance: slippage,
          userAddress: walletAddress || '',
        }),
      });
      console.log("🚀 ~ SwapInterface ~ amountWei:", amountWei)

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to get quote');
      }

      const data = await response.json();
      console.log("🚀 ~ SwapInterface ~ data:", data)
      setQuote(data.data);

      // // Update toAmount based on quote
      // if (!isTypingTo && data.data?.toToken?.amountFormatted) {
      //   const formatted = parseFloat(data.data.toToken.amountFormatted);
      //   setToAmount(formatted > 0 ? formatted.toFixed(6) : '');
      // }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch quote');
      setQuote(null);
    } finally {
      setLoading(false);
    }
  }, [fromAmount, fromToken.address, toToken.address, slippage, walletAddress, isTypingTo]);

  // Debounced quote fetching
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isTypingTo) {
        fetchQuote();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [fetchQuote, isTypingTo]);

  // Handle from amount change
  const handleFromAmountChange = (value: string) => {
    setFromAmount(value);
    setIsTypingTo(false);
  };

  // Handle to amount change
  const handleToAmountChange = (value: string) => {
    setToAmount(value);
    setIsTypingTo(true);
    // TODO: Reverse quote calculation when typing in "to" field
  };

  // Percentage buttons
  const setPercentage = (percent: number) => {
    if (fromToken.balance) {
      const balance = parseFloat(fromToken.balance);
      const amount = (balance * percent).toString();
      setFromAmount(amount);
      setIsTypingTo(false);
    }
  };

  // Format currency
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

  // Calculate exchange rate (guard all nested properties to avoid runtime errors)
  const exchangeRate =
    quote &&
    quote.toToken &&
    quote.toToken.amountFormatted &&
    parseFloat(fromAmount) > 0
      ? (parseFloat(quote.toToken.amountFormatted) / parseFloat(fromAmount)).toFixed(6)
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

        {/* Settings Panel */}
        {showSettings && (
          <div className="settings-panel">
            <div className="settings-row">
              <label>Slippage Tolerance</label>
              <div className="slippage-options">
                {[0.1, 0.5, 1.0].map((val) => (
                  <button
                    key={val}
                    className={slippage === val ? 'active' : ''}
                    onClick={() => setSlippage(val)}
                  >
                    {val}%
                  </button>
                ))}
                <input
                  type="number"
                  value={slippage}
                  onChange={(e) => setSlippage(parseFloat(e.target.value) || 0)}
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
            {fromToken.balance && (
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
              <div className="currency-value">
                {fromAmount ? formatCurrency(fromAmount) : '$0.00'}
              </div>
            </div>
            <div className="token-selector">
              <button className="token-button">
                {fromToken.symbol} ▼
              </button>
            </div>
          </div>
          {fromToken.balance && (
            <div className="percentage-buttons">
              <button onClick={() => setPercentage(0.25)}>25%</button>
              <button onClick={() => setPercentage(0.5)}>50%</button>
              <button onClick={() => setPercentage(1)}>MAX</button>
            </div>
          )}
        </div>

        {/* Swap Direction Button */}
        <div className="swap-direction">
          <button
            className="swap-button"
            onClick={() => {
              const temp = fromToken;
              setFromToken(toToken);
              setToToken(temp);
              setFromAmount('');
              setToAmount('');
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
            {toToken.balance && (
              <span className="balance">
                Balance: {parseFloat(toToken.balance).toFixed(4)}
              </span>
            )}
          </div>
          <div className="token-input-body">
            <div className="amount-section">
              <input
                type="number"
                value={toAmount}
                onChange={(e) => handleToAmountChange(e.target.value)}
                placeholder="0"
                className="amount-input"
                disabled={loading}
              />
              <div className="currency-value">
                {toAmount ? formatCurrency(toAmount) : '$0.00'}
              </div>
            </div>
            <div className="token-selector">
              <button className="token-button">
                {toToken.symbol} ▼
              </button>
            </div>
          </div>
        </div>

        {/* Quote Details */}
        {quote && (
          <div className="quote-details">
            <div className="quote-row">
              <span>Exchange Rate</span>
              <span>
                1 {fromToken.symbol} = {exchangeRate} {toToken.symbol}
              </span>
            </div>
            <div className="quote-row">
              <span>Price Impact</span>
              <span className={quote.priceImpact > 1 ? 'warning' : ''}>
                {quote.priceImpact.toFixed(2)}%
              </span>
            </div>
            <div className="quote-row">
              <span>Route</span>
              <span className="route-info">
                {(quote.route?.steps || []).map((step: any, i: number) => (
                  <span key={i}>
                    {step.dex}
                    {i < ((quote.route?.steps?.length ?? 0) - 1) && ' → '}
                  </span>
                ))}
              </span>
            </div>
            <div className="quote-row">
              <span>Estimated Gas</span>
              <span>{quote.estimatedGas}</span>
            </div>
            <div className="quote-row">
              <span>Gas Price</span>
              <span>{quote.gasPrice} gwei</span>
            </div>
            <div className="quote-row">
              <span>Aggregator</span>
              <span>{quote.aggregator}</span>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Action Button */}
        <button
          className="swap-action-button"
          disabled={!fromAmount || loading || !quote || parseFloat(fromAmount) <= 0}
        >
          {loading ? 'Fetching quote...' : !walletAddress ? 'Connect Wallet' : 'Swap'}
        </button>

        {/* Info Text */}
        <div className="info-text">
          Buy and sell crypto on multiple networks including Ethereum, BSC, and Polygon.
        </div>
      </div>

      {/* TradingView Chart Placeholder */}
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

