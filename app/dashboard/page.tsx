"use client"
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/AuthContext'
import { useWallet } from '@/hooks/WalletContext'
// import DashboardLayout from '../components/DashboardLayout'
import { 
  Wallet, 
  TrendingUp, 
  ArrowRightLeft, 
  DollarSign,
  Plus,
  Eye,
  EyeOff
} from 'lucide-react'

import {toast} from "sonner"
import Link from 'next/link'
import { databaseService } from '@/lib/database'
import { cryptoApi, formatCurrency, CRYPTO_ID_MAP } from '@/lib/crypto-api'
import LoadingSpinner from '@/components/loading-spinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function Dashboard() {
  const { user } = useAuth()
  const { isConnected, connectMetaMask, wallet, loading: walletLoading } = useWallet()
  const [stats, setStats] = useState<any>(null)
  const [recentTransactions, setRecentTransactions] = useState<any[]>([])
  const [cryptoPrices, setCryptoPrices] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [balanceVisible, setBalanceVisible] = useState(true)

  useEffect(() => {
    if (user) {
      loadDashboardData()
      loadCryptoPrices()
    }
  }, [user])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load user statistics
      const userStats = await databaseService.getUserTransactionStats(user!.sub)
      setStats(userStats)
      
      // Load recent transactions
      const transactions = await databaseService.getUserTransactions(user!.sub, 5)
      setRecentTransactions(transactions)
      
    } catch (error) {
      console.error('Error loading dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const loadCryptoPrices = async () => {
    try {
      const cryptoIds = Object.values(CRYPTO_ID_MAP).slice(0, 5) // Top 5 cryptos
      const prices = await cryptoApi.getCryptoPrices(cryptoIds, 'ngn')
      setCryptoPrices(prices)
    } catch (error) {
      console.error('Error loading crypto prices:', error)
    }
  }

  const handleConnectWallet = async () => {
    try {
      await connectMetaMask()
    } catch (error) {
        console.log(error, 'error')
      // Error is handled in WalletContext
    }
  }

  if (loading) {
    return (
    //   <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
    //   </DashboardLayout>
    )
  }

  return (
    // <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <div className="flex space-x-3">
            {!isConnected && (
              <button
                onClick={handleConnectWallet}
                disabled={walletLoading}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                {walletLoading ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <Wallet className="mr-2 h-4 w-4" />
                )}
                Connect Wallet
              </button>
            )}
            <Link
              href="/dashboard/convert"
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
            >
              <ArrowRightLeft className="mr-2 h-4 w-4" />
              Convert Now
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Conversions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.totalTransactions || 0}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats?.completedTransactions || 0}
                </p>
              </div>
              <ArrowRightLeft className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Value (NGN)</p>
                <div className="flex items-center">
                  <p className="text-2xl font-bold text-gray-900">
                    {balanceVisible ? (
                      formatCurrency(stats?.totalConvertedValue || 0, 'NGN')
                    ) : (
                      '₦***,***'
                    )}
                  </p>
                  <button
                    onClick={() => setBalanceVisible(!balanceVisible)}
                    className="ml-2 text-gray-400 hover:text-gray-600"
                  >
                    {balanceVisible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-orange-600">
                  {stats?.pendingTransactions || 0}
                </p>
              </div>
              <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
                <div className="h-3 w-3 rounded-full bg-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Wallet Status */}
        {isConnected ? (
            <Card 
        className='bg-white border-none '>
            <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900 mb-4">Connected Wallet</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Address</p>
                <p className="font-mono text-gray-900">{wallet?.address}</p>
                <p className="text-sm text-gray-600 mt-2">ETH Balance</p>
                <p className="text-lg font-semibold text-gray-900">
                  {parseFloat(wallet?.balance || '0').toFixed(4)} ETH
                </p>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  Connected
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
             <Card 
        className='bg-white border-none '>
            <CardContent className="text-center">
              <Wallet className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-lg font-medium text-gray-900">No Wallet Connected</h3>
              <p className="mt-1 text-gray-600">Connect your wallet to start converting cryptocurrencies</p>
              <button
                onClick={handleConnectWallet}
                disabled={walletLoading}
                className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center mx-auto"
              >
                {walletLoading ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <Plus className="mr-2 h-4 w-4" />
                )}
                Connect Wallet
              </button>
            </CardContent>
          </Card>
        )}

        {/* Live Crypto Prices */}
        <Card 
        className='bg-white border-none '
        // className="bg-white p-6 rounded-lg shadow-sm border" 
        >
            <CardHeader>
          <CardTitle className="text-lg font-semibold text-gray-900 ">Live Crypto Prices (NGN)</CardTitle>
            </CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(cryptoPrices).map(([crypto, data]: [string, any]) => (
              <div key={crypto} className="flex items-center justify-between py-2  border-b-[0.5px] border-grey-400 last:border-b-0">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                    <span className="text-blue-600 font-bold text-sm">
                      {crypto.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 capitalize">{crypto}</p>
                    <p className="text-sm text-gray-600">Last updated: {new Date(data.lastUpdated * 1000).toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {formatCurrency(data.price, 'NGN')}
                  </p>
                  <p className={`text-sm ${
                    data.change24h >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {data.change24h >= 0 ? '+' : ''}{data.change24h.toFixed(2)}%
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
         <Card 
        className='bg-white border-none '>
              <CardHeader className="flex items-center justify-between mb-4">
            <CardTitle className="text-lg font-semibold text-gray-900">Recent Transactions</CardTitle>
            <Link href="/dashboard/transactions" className="text-blue-600 hover:text-blue-500 text-sm font-medium">
              View all
            </Link>
          </CardHeader>
          
          {recentTransactions.length > 0 ? (
            <CardContent className="space-y-3">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between py-3 border-b last:border-b-0">
                  <div>
                    <p className="font-medium text-gray-900">
                      {transaction.from_currency} → {transaction.to_currency}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date(transaction.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(transaction.converted_amount || 0, transaction.to_currency)}
                    </p>
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                      transaction.status === 'pending' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {transaction.status}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          ) : (
            <CardContent className="text-center py-8">
              <ArrowRightLeft className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions yet</h3>
              <p className="mt-1 text-sm text-gray-600">Start converting your crypto to see transactions here</p>
              <Link
                href="/dashboard/convert"
                className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Start Converting
              </Link>
            </CardContent>
          )}
        </Card>
      </div>
  )
}
{/* </DashboardLayout> */}

export default Dashboard