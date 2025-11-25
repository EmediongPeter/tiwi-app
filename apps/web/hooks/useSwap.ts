import { useState } from 'react';

export function useSwap() {
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function execute(route: any, userAddress?: string) {
    setExecuting(true);
    setError(null);
    try {
      const res = await fetch('/api/v1/swap/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ route, userAddress }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || 'Failed to execute route');
      }
      const data = await res.json();
      setResult(data.data);
      return data.data;
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      setExecuting(false);
    }
  }

  return { execute, executing, result, error };
}