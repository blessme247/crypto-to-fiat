"use client"


import React, { createContext, useContext, useEffect, useState } from 'react'
import { ethers } from 'ethers'
import { MetaMaskSDK } from '@metamask/sdk'
import { toast } from "sonner";
// import { useAuth } from './AuthContext'
import { createClient } from "@/lib/supabase/client";
import { useAuth } from './AuthContext';
// import { Eip1193Provider } from 'ethers';

interface WalletInfo {
  address: string
  balance: string
  chainId: number
  provider: ethers.BrowserProvider
}

interface WalletContextType {
  isConnected: boolean
  wallet: WalletInfo | null
  loading: boolean
  connectMetaMask: () => Promise<void>
  disconnectWallet: () => void
  getTokenBalance: (tokenAddress: string) => Promise<string>
  savedWallets: unknown[]
  refreshSavedWallets: () => Promise<void>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: React.ReactNode,
 }) {
  
  const { user } = useAuth()
  const [isConnected, setIsConnected] = useState(false)
  const [wallet, setWallet] = useState<WalletInfo | null>(null)
  const [loading, setLoading] = useState(false)
  const [savedWallets, setSavedWallets] = useState<unknown[]>([])
  const [metaMaskSDK, setMetaMaskSDK] = useState<MetaMaskSDK | null>(null)

  const supabase = createClient();

  useEffect(()=> {

    // Initialize MetaMask SDK
    const intializeMetaMaskSDK = ()=> {
  
      const _metaMaskSDK =   new MetaMaskSDK({
        dappMetadata: {
          name: 'Crypto Wallet Platform',
          url: typeof window !== 'undefined' ? window.location.host : '',
        },
        preferDesktop: false,
      })
  
      setMetaMaskSDK(_metaMaskSDK)
      // return _metaMaskSDK
    }

    intializeMetaMaskSDK()
  },[])


  useEffect(() => {
    // Check if already connected
    checkConnection()
    
    // Load saved wallets if user is authenticated
    if (user) {
      refreshSavedWallets()
    } else {
      setSavedWallets([])
    }
  }, [user])

  const checkConnection = async () => {
    try {
      if (typeof window !== 'undefined' && window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const accounts = await window.ethereum.request({ method: 'eth_accounts' })
        // console.log(accounts, "accounts")
        
        if (accounts && accounts.length > 0) {
          const network = await provider.getNetwork()
          const balance = await provider.getBalance(accounts[0])
          // console.log(network, "network")
          
          setWallet({
            address: accounts[0],
            balance: ethers.formatEther(balance),
            chainId: Number(network.chainId),
            provider
          })
          setIsConnected(true)
        }
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error)
    }
  }

  const connectMetaMask = async () => {
    setLoading(true)
    try {
      let provider
      
      if (typeof window !== 'undefined' && window.ethereum) {
        provider = new ethers.BrowserProvider(window.ethereum)
      } else {
        // if(metaMaskSDK){
          
        // }
        // Use MetaMask SDK for mobile or when MetaMask is not installed
        await metaMaskSDK?.connect()
        const ethereum = metaMaskSDK?.getProvider()
        if (!ethereum) throw new Error('MetaMask provider not found')
        provider = new ethers.BrowserProvider(ethereum)
      }

      // Request account access
      const accounts = await provider.send('eth_requestAccounts', [])
      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found')
      }

      const address = accounts[0]
      const network = await provider.getNetwork()
      const balance = await provider.getBalance(address)

      const walletInfo = {
        address,
        balance: ethers.formatEther(balance),
        chainId: Number(network.chainId),
        provider
      }

      setWallet(walletInfo)
      setIsConnected(true)
      
      // Save wallet to database if user is authenticated
      if (user) {
        try {
          const { error } = await supabase
            .from('wallets')
            .upsert({
              user_id: user.sub,
              wallet_address: address,
              wallet_type: 'MetaMask',
              wallet_name: `MetaMask (${address.slice(0, 6)}...${address.slice(-4)})`,
              is_active: true,
              updated_at: new Date().toISOString()
            }, {
              onConflict: 'user_id, wallet_address'
            })
          
          if (error) {
            console.error('Error saving wallet:', error)
          } else {
            refreshSavedWallets()
          }
        } catch (dbError) {
          console.error('Database error saving wallet:', dbError)
        }
      }
      
      toast.success(`Wallet connected: ${address.slice(0, 6)}...${address.slice(-4)}`)
    } catch (error: unknown) {
      console.error('Error connecting wallet:', error)
      toast.error(
        typeof error === 'object' && error !== null && 'message' in error
          ? (error as { message?: string }).message || 'Failed to connect wallet'
          : 'Failed to connect wallet'
      )
    } finally {
      setLoading(false)
    }
  }

  const disconnectWallet = () => {
    setWallet(null)
    setIsConnected(false)
    toast.success('Wallet disconnected')
  }

  const getTokenBalance = async (tokenAddress: string): Promise<string> => {
    if (!wallet?.provider || !wallet.address) {
      throw new Error('Wallet not connected')
    }

    try {
      // ERC-20 ABI for balanceOf function
      const erc20Abi = [
        'function balanceOf(address owner) view returns (uint256)',
        'function decimals() view returns (uint8)'
      ]
      
      const contract = new ethers.Contract(tokenAddress, erc20Abi, wallet.provider)
      const balance = await contract.balanceOf(wallet.address)
      const decimals = await contract.decimals()
      
      return ethers.formatUnits(balance, decimals)
    } catch (error) {
      console.error('Error getting token balance:', error)
      throw error
    }
  }

  const refreshSavedWallets = async () => {
    if (!user) return
    
    try {
      const { data, error } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.sub)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      setSavedWallets(data || [])
    } catch (error) {
      console.error('Error fetching saved wallets:', error)
    }
  }

  return (
    <WalletContext.Provider value={{
      isConnected,
      wallet,
      loading,
      connectMetaMask,
      disconnectWallet,
      getTokenBalance,
      savedWallets,
      refreshSavedWallets
    }}>
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}