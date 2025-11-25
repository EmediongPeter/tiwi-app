import { useAccount, useDisconnect, useEnsAvatar, useEnsName, useChains, useBalance, useChainId, useConfig } from 'wagmi'
import { getChains } from '@wagmi/core'
import { wagmiConfig } from '@/app/providers'
export function Account() {
  const { address } = useAccount()
  const { disconnect } = useDisconnect()
  // const { data: ensName } = useEnsName({ address })
  // const { data: ensAvatar } = useEnsAvatar({ name: ensName! })
  const datachains = useChains();
  console.log("🚀 ~ Account ~ datachains:", datachains)
  const { data: balance } = useBalance({address})
  console.log("🚀 ~ Account ~ balance:", balance)
  const config = useConfig()
  console.log("🚀 ~ Account ~ config:", config)
  const chainId = useChainId()
  console.log("🚀 ~ Account ~ chainId:", chainId)

  const chains = getChains(wagmiConfig)
  console.log("🚀 ~ Account ~ chains:", chains)

  return (
    <div>
      {/* {ensAvatar && <img alt="ENS Avatar" src={ensAvatar} />} */}
      {address && <div>{address}</div>}
      <button onClick={() => disconnect()}>Disconnect</button>
    </div>
  )
}