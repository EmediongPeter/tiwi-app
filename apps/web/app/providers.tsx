'use client';
import { SwapProvider } from "@/context/SwapContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { FC, useEffect, useState } from "react";
import { createConfig as createWagmiConfig, http, WagmiProvider, useAccount, Config, createStorage, cookieStorage, CreateConnectorFn } from "wagmi";
import { mainnet, bsc, base, arbitrum, polygon, avalanche, optimism, fantom} from 'wagmi/chains'
import { injected, metaMask, safe, walletConnect, } from 'wagmi/connectors'
import { Account } from "@/components/account";
import { WalletOptions } from "@/components/wallet-options";
import { Profile } from "@/components/profile";
import { EVM, getChains, ChainType } from "@lifi/sdk";
import { getWalletClient, switchChain } from "@wagmi/core";
import { createConfig as createLifiConfig, config} from "@lifi/sdk"
import { createClient } from "viem";

const projectId = '<WALLETCONNECT_PROJECT_ID>'
// export const wagmiConfig: Config = createConfig({
//     chains: [mainnet, bsc, base, arbitrum, polygon, avalanche, optimism, fantom],
//     connectors: [
//         injected(),
//         walletConnect({ projectId }),
//         metaMask(),
//         // safe(),
//     ],
//     ssr: true,
//     transports: {
//         [mainnet.id]: http(),
//         [bsc.id]: http(),
//         [base.id]: http(),
//         [arbitrum.id]: http(),
//         [polygon.id]: http(),
//         [avalanche.id]: http(),
//         [optimism.id]: http(),
//         [fantom.id]: http()
//     },
//     storage: createStorage({
//         storage: cookieStorage,
//     }),
// })

const connectors: CreateConnectorFn[] = [injected(),metaMask()];

export const wagmiConfig: Config = createWagmiConfig({
  chains: [mainnet, arbitrum, optimism, polygon, base, bsc],
  connectors,
  ssr: true,
  client({ chain }) {
    return createClient({ chain, transport: http() });
  },
});

createLifiConfig({
  integrator: 'LIFISwapApp',
  providers: [
    EVM({
      getWalletClient: () => getWalletClient(wagmiConfig),
      switchChain: async (chainId) => {
        const chain = await switchChain(wagmiConfig, { chainId });
        return getWalletClient(wagmiConfig, { chainId: chain.id });
      },
    }),
  ],
  preloadChains: false,
});

const ChainSync: FC = () => {
  useEffect(() => {
    const syncChains = async () => {
      try {
        const chains = await getChains({
          chainTypes: [ChainType.EVM],
        });
        // Update chain configuration for LI.FI SDK
        config.setChains(chains);
      } catch (error) {
        console.error('Error loading chains:', error);
      }
    };
    
    syncChains();
  }, []);

  return null;
};


function ConnectWallet() {
    const { isConnected } = useAccount()
    if (isConnected) return <>
        <Profile />
        <Account />
    </>
    return <WalletOptions />
}

export function AppProviders({
    children,
    initialState,
}: Readonly<{
    children: React.ReactNode;
    initialState?: any;
}>) {
    const [client] = useState(() => new QueryClient());
    console.log("🚀 ~ AppProviders ~ wagmiConfig:", wagmiConfig.state)
    return (
        <ThemeProvider>
            <WagmiProvider config={wagmiConfig} initialState={initialState}>
                <QueryClientProvider client={client}>
                    <SwapProvider>
                        <ChainSync />
                        <ConnectWallet />
                        {children}
                    </SwapProvider>
                </QueryClientProvider>
            </WagmiProvider>
        </ThemeProvider>
    );
}
