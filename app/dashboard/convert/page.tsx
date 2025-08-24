"use client"
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/AuthContext'
import { useWallet } from '@/hooks/WalletContext'
// import DashboardLayout from '../components/DashboardLayout'
import { 
  ArrowRightLeft, 
  Calculator,
  Wallet,
//   CreditCard,
  AlertCircle,
  CheckCircle,
  RefreshCw
} from 'lucide-react'
// import Link from 'next/link'
import { databaseService } from '@/lib/database'
import { cryptoApi, formatCurrency, formatCrypto, CRYPTO_ID_MAP, FIAT_CURRENCIES } from '@/lib/crypto-api'
import LoadingSpinner from '@/components/loading-spinner'
import {toast} from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function ConvertPage() {
  const { user } = useAuth()
  const { isConnected, connectMetaMask, wallet, loading: walletLoading } = useWallet()

//    console.log(user, 'user in convert page')
  
  // Form state
  const [fromCurrency, setFromCurrency] = useState('BTC')
  const [toCurrency, setToCurrency] = useState('NGN')
  const [amount, setAmount] = useState('')
  const [accountDetailId, setAccountDetailId] = useState('')
  
  // Data state
  const [cryptoPrices, setCryptoPrices] = useState<any>({})
  const [conversionRates, setConversionRates] = useState<any>({})
  const [accountDetails, setAccountDetails] = useState<any[]>([])
  const [currencies, setCurrencies] = useState<any[]>([])
  
  // Loading states
  const [loading, setLoading] = useState(true)
  const [converting, setConverting] = useState(false)
  const [loadingRates, setLoadingRates] = useState(false)
  
  // Calculated values
  const [convertedAmount, setConvertedAmount] = useState(0)
  const [fees, setFees] = useState(0)
  const [exchangeRate, setExchangeRate] = useState(0)

//   console.log(accountDetails, 'account detials')

  useEffect(() => {
    if (user) {
      loadInitialData()
    }
  }, [user])

  useEffect(() => {
    if (fromCurrency && toCurrency && amount) {
      calculateConversion()
    } else {
      setConvertedAmount(0)
      setFees(0)
      setExchangeRate(0)
    }
  }, [fromCurrency, toCurrency, amount, cryptoPrices, conversionRates])

  const loadInitialData = async () => {
    try {
      setLoading(true)
      
      // Load currencies
      const allCurrencies = await databaseService.getCurrencies()
      setCurrencies(allCurrencies)
      
      // Load user account details
      const accounts = await databaseService.getUserAccountDetails(user!.sub)
      console.log(accountDetails, 'account detials in load intial data')
      setAccountDetails(accounts)
      
      // Load initial rates
      await loadRates()
      
    } catch (error) {
      console.error('Error loading initial data:', error)
      toast.error('Failed to load conversion data')
    } finally {
      setLoading(false)
    }
  }

  const loadRates = async () => {
    try {
      setLoadingRates(true)
      
      // Load crypto prices
      const cryptoIds = Object.values(CRYPTO_ID_MAP)
      const prices = await cryptoApi.getCryptoPrices(cryptoIds, 'usd')
      setCryptoPrices(prices)
      
      // Load fiat conversion rates
      const fiatCodes = FIAT_CURRENCIES.map(c => c.code)
      const rates = await cryptoApi.getConversionRates('USD', fiatCodes)
      setConversionRates(rates)
      
    } catch (error) {
      console.error('Error loading rates:', error)
      toast.error('Failed to load exchange rates')
    } finally {
      setLoadingRates(false)
    }
  }

  const calculateConversion = () => {
    const amountNum = parseFloat(amount)
    if (!amountNum || amountNum <= 0) {
      setConvertedAmount(0)
      setFees(0)
      setExchangeRate(0)
      return
    }

    try {
      // Get crypto price in USD
      const cryptoId = CRYPTO_ID_MAP[fromCurrency]
      const cryptoPrice = cryptoPrices[cryptoId]?.price || 0
      
      if (cryptoPrice === 0) {
        setConvertedAmount(0)
        setFees(0)
        setExchangeRate(0)
        return
      }

      // Convert to USD value
      const usdValue = amountNum * cryptoPrice
      
      // Get fiat conversion rate
      let fiatRate = 1
      if (toCurrency !== 'USD') {
        fiatRate = conversionRates[toCurrency]?.rate || 1
      }
      
      // Calculate final amount
      const finalAmount = usdValue * fiatRate
      
      // Calculate fees (1.5%)
      const feeAmount = finalAmount * 0.015
      const netAmount = finalAmount - feeAmount
      
      setConvertedAmount(netAmount)
      setFees(feeAmount)
      setExchangeRate(cryptoPrice * fiatRate)
      
    } catch (error) {
      console.error('Error calculating conversion:', error)
      setConvertedAmount(0)
      setFees(0)
      setExchangeRate(0)
    }
  }

  const handleConvert = async () => {
    if (!isConnected) {
      toast.error('Please connect your wallet first')
      return
    }

    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount')
      return
    }

    if (!accountDetailId && toCurrency !== 'USDT' && toCurrency !== 'USDC') {
      toast.error('Please select a bank account for fiat conversions')
      return
    }

    try {
      setConverting(true)
      
       await cryptoApi.convertCrypto({
        fromCurrency,
        toCurrency,
        amount: parseFloat(amount),
        walletId: wallet?.address,
        accountDetailId: accountDetailId || undefined
      })
      
      toast.success('Conversion initiated successfully!')
      
      // Reset form
      setAmount('')
      setAccountDetailId('')
      
      // You could redirect to transactions page or show confirmation modal
      
    } catch (error: any) {
      console.error('Conversion error:', error)
      toast.error(error.message || 'Failed to initiate conversion')
    } finally {
      setConverting(false)
    }
  }

  const cryptoCurrencies = currencies.filter(c => c.is_crypto)
  const fiatCurrencies = currencies.filter(c => !c.is_crypto)
  const accountsForCurrency = accountDetails.filter(acc => 
    acc.currencies.code === toCurrency
  )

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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Convert Cryptocurrency</h1>
          <button
            onClick={loadRates}
            disabled={loadingRates}
            className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border rounded-lg hover:bg-gray-50"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${loadingRates ? 'animate-spin' : ''}`} />
            Refresh Rates
          </button>
        </div>

        {/* Wallet Connection Alert */}
        {!isConnected && (
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-orange-400 mr-3" />
              <div>
                <h3 className="text-sm font-medium text-orange-800">Wallet Not Connected</h3>
                <p className="text-sm text-orange-700 mt-1">
                  You need to connect your wallet to perform conversions.
                </p>
                <button
                  onClick={connectMetaMask}
                  disabled={walletLoading}
                  className="mt-2 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center text-sm"
                >
                  {walletLoading ? (
                    <LoadingSpinner size="sm" className="mr-2" />
                  ) : (
                    <Wallet className="mr-2 h-4 w-4" />
                  )}
                  Connect Wallet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Conversion Form */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Input Section */}
        
          <div className="lg:col-span-2 space-y-6">
              <Card 
        className='bg-white border-none '>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Calculator className="mr-2 h-5 w-5" />
                Conversion Calculator
              </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* From Currency */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    From (Cryptocurrency)
                  </label>
                  <select
                    value={fromCurrency}
                    onChange={(e) => setFromCurrency(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {cryptoCurrencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.name} ({currency.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    step="any"
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-center">
                  <div className="bg-gray-100 p-3 rounded-full">
                    <ArrowRightLeft className="h-6 w-6 text-gray-600" />
                  </div>
                </div>

                {/* To Currency */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    To (Fiat Currency)
                  </label>
                  <select
                    value={toCurrency}
                    onChange={(e) => setToCurrency(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    {fiatCurrencies.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.name} ({currency.code})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Bank Account Selection */}
                {toCurrency !== 'USDT' && toCurrency !== 'USDC' && accountsForCurrency.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bank Account
                    </label>
                    <select
                      value={accountDetailId}
                      onChange={(e) => setAccountDetailId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select bank account</option>
                      {accountsForCurrency.map((account) => (
                        <option key={account.id} value={account.id}>
                          {account.bank_name} - {account.account_number}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Conversion Summary */}
          <div className="space-y-6">
            <Card 
        className='bg-white border-none '>
            <CardHeader>

              <CardTitle className="text-lg font-semibold text-gray-900 mb-4">Conversion Summary</CardTitle>
            </CardHeader>
              
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">
                    {amount ? formatCrypto(parseFloat(amount), fromCurrency) : '-'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Exchange Rate:</span>
                  <span className="font-medium">
                    {exchangeRate > 0 ? `1 ${fromCurrency} = ${formatCurrency(exchangeRate, toCurrency)}` : '-'}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Conversion Fee (1.5%):</span>
                  <span className="font-medium text-orange-600">
                    {fees > 0 ? formatCurrency(fees, toCurrency) : '-'}
                  </span>
                </div>
                
                <hr />
                
                <div className="flex justify-between">
                  <span className="text-gray-900 font-semibold">You&apos;ll receive:</span>
                  <span className="font-bold text-green-600 text-lg">
                    {convertedAmount > 0 ? formatCurrency(convertedAmount, toCurrency) : '-'}
                  </span>
                </div>

                 <button
                onClick={handleConvert}
                disabled={!isConnected || converting || !amount || convertedAmount <= 0}
                className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {converting ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <ArrowRightLeft className="mr-2 h-4 w-4" />
                )}
                {converting ? 'Converting...' : 'Convert Now'}
              </button>
              </CardContent>
              
              {/* <button
                onClick={handleConvert}
                disabled={!isConnected || converting || !amount || convertedAmount <= 0}
                className="w-full mt-6 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {converting ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <ArrowRightLeft className="mr-2 h-4 w-4" />
                )}
                {converting ? 'Converting...' : 'Convert Now'}
              </button> */}
            </Card>
            
            {/* Rate Information */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start">
                <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                <div className="text-sm">
                  <p className="text-blue-900 font-medium">Real-time Rates</p>
                  <p className="text-blue-700 mt-1">
                    Rates are updated in real-time using CoinGecko API with support for Nigerian Naira and other major currencies.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    // </DashboardLayout>
  )
}

export default ConvertPage