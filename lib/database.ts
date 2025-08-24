/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/lib/supabase/client";

// Database service functions
export const databaseService = {
  // Currencies
  async getCurrencies() {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('currencies')
      .select('*')
      .eq('is_active', true)
      .order('name')
    
    if (error) throw error
    return data
  },

  async getCryptoCurrencies() {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('currencies')
      .select('*')
      .eq('is_crypto', true)
      .eq('is_active', true)
      .order('name')
    
    if (error) throw error
    return data
  },

  async getFiatCurrencies() {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('currencies')
      .select('*')
      .eq('is_crypto', false)
      .eq('is_active', true)
      .order('name')
    
    if (error) throw error
    return data
  },

  // User Profile
  async getUserProfile(userId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
    
    if (error) throw error
    return data
  },

  async updateUserProfile(userId: string, updates: any) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .maybeSingle()
    
    if (error) throw error
    return data
  },

  // Wallets
  async getUserWallets(userId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async addWallet(walletData: any) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('wallets')
      .insert(walletData)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async updateWallet(walletId: string, updates: any) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('wallets')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', walletId)
      .select()
      .single()
    
    if (error) throw error
    return data
  },

  async deleteWallet(walletId: string) {
    const supabase = await createClient();
    const { error } = await supabase
      .from('wallets')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', walletId)
    
    if (error) throw error
  },

  // Account Details
  async getUserAccountDetails(userId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('account_details')
      .select(`
        *,
        currencies!inner(*)
      `)
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async addAccountDetail(accountData: any) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('account_details')
      .insert(accountData)
      .select(`
        *,
        currencies!inner(*)
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async updateAccountDetail(accountId: string, updates: any) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('account_details')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', accountId)
      .select(`
        *,
        currencies!inner(*)
      `)
      .single()
    
    if (error) throw error
    return data
  },

  async deleteAccountDetail(accountId: string) {
    const supabase = await createClient();
    const { error } = await supabase
      .from('account_details')
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq('id', accountId)
    
    if (error) throw error
  },

  // Transactions
  async getUserTransactions(userId: string, limit: number = 50) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit)
    
    if (error) throw error
    return data
  },

  async getTransaction(transactionId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('id', transactionId)
      .single()
    
    if (error) throw error
    return data
  },

  // Statistics
  async getUserTransactionStats(userId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('transactions')
      .select('status, converted_amount, to_currency, fees')
      .eq('user_id', userId)
    
    if (error) throw error
    
    const stats = {
      totalTransactions: data.length,
      completedTransactions: data.filter(t => t.status === 'completed').length,
      pendingTransactions: data.filter(t => t.status === 'pending').length,
      totalConvertedValue: data
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + (t.converted_amount || 0), 0),
      totalFees: data
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + (t.fees || 0), 0)
    }
    
    return stats
  }
}