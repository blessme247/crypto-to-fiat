// import { supabase } from './supabase'
import { createClient } from "@/lib/supabase/client";



interface CryptoPriceData {
  [currency: string]: {
    price: number
    change24h: number
    lastUpdated: number
  }
}

interface ConversionRateData {
  [currency: string]: {
    rate: number
    provider: string
    lastUpdated: string
  }
}

export const cryptoApi = {
  // Fetch crypto prices
  async getCryptoPrices(currencies: string[], vsCurrency: string = 'usd'): Promise<CryptoPriceData> {
    try {
        const supabase = await createClient();
      const { data, error } = await supabase.functions.invoke('crypto-prices', {
        body: { currencies, vsCurrency }
      })
      
      if (error) throw error
      return data.data.prices
    } catch (error) {
      console.error('Error fetching crypto prices:', error)
      throw error
    }
  },

  // Get conversion rates
  async getConversionRates(baseCurrency: string, targetCurrencies: string[]): Promise<ConversionRateData> {
    try {
        const supabase = await createClient();

      const { data, error } = await supabase.functions.invoke('get-conversion-rates', {
        body: { baseCurrency, targetCurrencies }
      })
      
      if (error) throw error
      return data.data.rates
    } catch (error) {
      console.error('Error fetching conversion rates:', error)
      throw error
    }
  },

  // Convert crypto to fiat
  async convertCrypto(params: {
    fromCurrency: string
    toCurrency: string
    amount: number
    walletId?: string
    accountDetailId?: string
  }) {
    try {
        const supabase = await createClient();
      const { data, error } = await supabase.functions.invoke('convert-crypto', {
        body: params
      })
      
      if (error) throw error
      return data.data
    } catch (error) {
      console.error('Error converting crypto:', error)
      throw error
    }
  },

  // Process transaction
  async processTransaction(transactionId: string, action: 'confirm' | 'cancel') {
    try {
        const supabase = await createClient();

      const { data, error } = await supabase.functions.invoke('process-transaction', {
        body: { transactionId, action }
      })
      
      if (error) throw error
      return data.data
    } catch (error) {
      console.error('Error processing transaction:', error)
      throw error
    }
  }
}

// Currency mapping for CoinGecko API
export const CRYPTO_ID_MAP: Record<string, string> = {
  'BTC': 'bitcoin',
  'ETH': 'ethereum',
  'USDT': 'tether',
  'USDC': 'usd-coin',
  'BNB': 'binancecoin',
  'ADA': 'cardano',
  'DOGE': 'dogecoin',
  'MATIC': 'matic-network',
  'SOL': 'solana',
  'DOT': 'polkadot'
}

// Supported fiat currencies
export const FIAT_CURRENCIES = [
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'GH₵' }
]

// Format currency values
export const formatCurrency = (amount: number, currency: string): string => {
  const currencyInfo = FIAT_CURRENCIES.find(c => c.code === currency)
  const symbol = currencyInfo?.symbol || currency
  
  if (currency === 'NGN' || currency === 'JPY') {
    // No decimal places for whole number currencies
    return `${symbol}${amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}`
  }
  
  return `${symbol}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

// Format crypto values
export const formatCrypto = (amount: number, currency: string): string => {
  const decimals = amount < 1 ? 6 : amount < 100 ? 4 : 2
  return `${amount.toLocaleString('en-US', { maximumFractionDigits: decimals })} ${currency}`
}