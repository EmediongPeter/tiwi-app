import { ChainId } from "@lifi/sdk";

export function normalizeSlippage(input?: number | string): number | undefined {
    // TODO: Update this normalize slippage to simply say 1 thing, either a 0.5% = 0.005, 1% = 0.01 3% = 0.03 slippage
    if (input === undefined || input === null) return undefined;
    const n = typeof input === 'string' ? parseFloat(input) : input;
    if (Number.isNaN(n)) return undefined;
    // If user sends 0.5 meaning 0.5% -> to decimal 0.005
    if (n > 1) return n / 100;    // e.g. user typed 50 -> 0.5
    if (n > 0 && n < 1) {
        // Could be 0.5 meaning 0.5% (your convention). If you expect 0.5 => 0.005,
        // we need to handle both forms. Let's assume: if n <= 5 we treat as percent.
        if (n <= 5) return n / 100; // treat 0.5 => 0.005
        return n;
    }
    return n;
}

/**
 * Normalize chain input (number or string symbol) to ChainId.
 * Throws if chain is invalid.
 */
export function normalizeChain(input: number | string): ChainId {
    if (typeof input === 'number') {
        const chainId = input as ChainId;
        if (!Object.values(ChainId).includes(chainId)) {
            throw new Error(`Unknown ChainId: ${chainId}`);
        }
        return chainId;
    }

    // --- 2. Handle string input
    if (typeof input === 'string') {
        const key = input.trim().toUpperCase();
        const chainId = ChainId[key as keyof typeof ChainId];

        if (chainId === undefined || chainId === null) {
            const supported = Object.keys(ChainId).join(', ');
            throw new Error(`Invalid chain: "${input}". Supported: ${supported.slice(0, 10)}...`);
        }
        return chainId;
    }

    // --- 3. Fallback for unexpected input types
    throw new TypeError(
        `Unsupported input type: ${typeof input}. Expected string or number.`
    );
}