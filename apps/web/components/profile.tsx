'use client'
import { useAccount, useEnsName } from 'wagmi'

export function Profile() {
  const { address, status, chain } = useAccount()
  console.log("🚀 ~ Profile ~ address:", address)
  // const { data, error, status } = useEnsName({ address })
  console.log("🚀 ~ Profile ~ status:", status)
  console.log("🚀 ~ Profile ~ chain:", chain)
  if (status === 'connecting') return <div>Loading ENS name</div>
  // if (status === 'error')
    // return <div>Error fetching ENS name: {error.message}</div>
  return <>
  {chain && <div>Active chain: {chain!.name}</div>}
  <div>ENS name: {address}</div></>
}