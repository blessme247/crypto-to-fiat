"use client"
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/AuthContext'
import { 
  User,
  CreditCard,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
//   Bank,
  Shield,
  Landmark
} from 'lucide-react'
import { databaseService } from '@/lib/database'
// import {  FIAT_CURRENCIES  } from '@/lib/crypto-api'
import LoadingSpinner from '@/components/loading-spinner'
import {toast} from "sonner"

function AccountPage() {
  const { user } = useAuth()
  const [profile, setProfile] = useState<any>(null)
  const [accountDetails, setAccountDetails] = useState<any[]>([])
  const [currencies, setCurrencies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProfile, setEditingProfile] = useState(false)
  const [showAddAccount, setShowAddAccount] = useState(false)
  const [editingAccount, setEditingAccount] = useState<any>(null)


//   console.log(profile, "profile")
  
  // Form states
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    phone_number: ''
  })
  
  const [accountForm, setAccountForm] = useState({
    currency_id: '',
    bank_name: '',
    account_number: '',
    account_holder: '',
    routing_number: '',
    swift_code: '',
    bank_code: ''
  })

  useEffect(() => {
    if (user) {
      loadAccountData()
    }
  }, [user])

  const loadAccountData = async () => {
    try {
      setLoading(true)
      
      // Load user profile
      const userProfile = await databaseService.getUserProfile(user!.id)
      setProfile(userProfile)
      if (userProfile) {
        setProfileForm({
          full_name: userProfile.full_name || '',
          phone_number: userProfile.phone_number || ''
        })
      }
      
      // Load account details
      const accounts = await databaseService.getUserAccountDetails(user!.id)
      setAccountDetails(accounts)
      
      // Load fiat currencies
      const fiatCurrencies = await databaseService.getFiatCurrencies()
      setCurrencies(fiatCurrencies)
      
    } catch (error) {
      console.error('Error loading account data:', error)
      toast.error('Failed to load account data')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateProfile = async () => {
    try {
      if (!profileForm.full_name.trim()) {
        toast.error('Full name is required')
        return
      }
      
      const updatedProfile = await databaseService.updateUserProfile(user!.id, profileForm)
      setProfile(updatedProfile)
      setEditingProfile(false)
      toast.success('Profile updated successfully')
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Failed to update profile')
    }
  }

  const handleAddAccount = async () => {
    try {
      if (!accountForm.currency_id || !accountForm.bank_name.trim() || 
          !accountForm.account_number.trim() || !accountForm.account_holder.trim()) {
        toast.error('Please fill in all required fields')
        return
      }
      
      const newAccount = await databaseService.addAccountDetail({
        user_id: user!.id,
        currency_id: parseInt(accountForm.currency_id),
        bank_name: accountForm.bank_name,
        account_number: accountForm.account_number,
        account_holder: accountForm.account_holder,
        routing_number: accountForm.routing_number || null,
        swift_code: accountForm.swift_code || null,
        bank_code: accountForm.bank_code || null
      })
      
      setAccountDetails([newAccount, ...accountDetails])
      setShowAddAccount(false)
      resetAccountForm()
      toast.success('Bank account added successfully')
    } catch (error) {
      console.error('Error adding account:', error)
      toast.error('Failed to add bank account')
    }
  }

  const handleUpdateAccount = async () => {
    try {
      if (!accountForm.bank_name.trim() || !accountForm.account_number.trim() || 
          !accountForm.account_holder.trim()) {
        toast.error('Please fill in all required fields')
        return
      }
      
      const updatedAccount = await databaseService.updateAccountDetail(
        editingAccount.id,
        {
          bank_name: accountForm.bank_name,
          account_number: accountForm.account_number,
          account_holder: accountForm.account_holder,
          routing_number: accountForm.routing_number || null,
          swift_code: accountForm.swift_code || null,
          bank_code: accountForm.bank_code || null
        }
      )
      
      setAccountDetails(accountDetails.map(acc => 
        acc.id === editingAccount.id ? updatedAccount : acc
      ))
      setEditingAccount(null)
      resetAccountForm()
      toast.success('Account updated successfully')
    } catch (error) {
      console.error('Error updating account:', error)
      toast.error('Failed to update account')
    }
  }

  const handleDeleteAccount = async (accountId: string) => {
    if (!confirm('Are you sure you want to delete this bank account?')) {
      return
    }
    
    try {
      await databaseService.deleteAccountDetail(accountId)
      setAccountDetails(accountDetails.filter(acc => acc.id !== accountId))
      toast.success('Account deleted successfully')
    } catch (error) {
      console.error('Error deleting account:', error)
      toast.error('Failed to delete account')
    }
  }

  const resetAccountForm = () => {
    setAccountForm({
      currency_id: '',
      bank_name: '',
      account_number: '',
      account_holder: '',
      routing_number: '',
      swift_code: '',
      bank_code: ''
    })
  }

  const startEditAccount = (account: any) => {
    setEditingAccount(account)
    setAccountForm({
      currency_id: account.currency_id.toString(),
      bank_name: account.bank_name,
      account_number: account.account_number,
      account_holder: account.account_holder,
      routing_number: account.routing_number || '',
      swift_code: account.swift_code || '',
      bank_code: account.bank_code || ''
    })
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
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <User className="mr-3 h-6 w-6" />
            Account Settings
          </h1>
        </div>

        {/* Profile Section */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Profile Information</h2>
              {!editingProfile && (
                <button
                  onClick={() => setEditingProfile(true)}
                  className="text-blue-600 hover:text-blue-700 flex items-center"
                >
                  <Edit className="mr-1 h-4 w-4" />
                  Edit
                </button>
              )}
            </div>
          </div>
          
          <div className="p-6">
            {editingProfile ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.full_name}
                    onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your full name"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone_number}
                    onChange={(e) => setProfileForm({ ...profileForm, phone_number: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your phone number"
                  />
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={handleUpdateProfile}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingProfile(false)
                      setProfileForm({
                        full_name: profile?.full_name || '',
                        phone_number: profile?.phone_number || ''
                      })
                    }}
                    className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 flex items-center"
                  >
                    <X className="mr-2 h-4 w-4" />
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <p className="mt-1 text-sm text-gray-900">{user?.email}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Full Name</label>
                  <p className="mt-1 text-sm text-gray-900">{user?.user_metadata?.full_name || 'Not provided'}</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone Number</label>
                  <p className="mt-1 text-sm text-gray-900">{profile?.phone_number || 'Not provided'}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bank Accounts Section */}
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <CreditCard className="mr-2 h-5 w-5" />
                Bank Accounts
              </h2>
              <button
                onClick={() => {
                  setShowAddAccount(true)
                  resetAccountForm()
                }}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Account
              </button>
            </div>
          </div>
          
          <div className="p-6">
            {accountDetails.length > 0 ? (
              <div className="space-y-4">
                {accountDetails.map((account) => (
                  <div key={account.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Landmark  className="h-8 w-8 text-blue-600 mr-3" />
                        <div>
                          <h3 className="font-medium text-gray-900">{account.bank_name}</h3>
                          <p className="text-sm text-gray-600">
                            {account.currencies.name} ({account.currencies.code})
                          </p>
                          <p className="text-sm text-gray-600">
                            Account: {account.account_number}
                          </p>
                          <p className="text-sm text-gray-600">
                            Holder: {account.account_holder}
                          </p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => startEditAccount(account)}
                          className="text-blue-600 hover:text-blue-700 p-2"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAccount(account.id)}
                          className="text-red-600 hover:text-red-700 p-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No bank accounts</h3>
                <p className="mt-1 text-sm text-gray-600">
                  Add your bank account details to receive fiat conversions
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Add/Edit Account Modal */}
        {(showAddAccount || editingAccount) && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div 
                className="fixed inset-0 bg-black bg-opacity-50" 
                onClick={() => {
                  setShowAddAccount(false)
                  setEditingAccount(null)
                  resetAccountForm()
                }} 
              />
              <div className="relative bg-white rounded-lg max-w-md w-full p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {editingAccount ? 'Edit' : 'Add'} Bank Account
                  </h3>
                  <button
                    onClick={() => {
                      setShowAddAccount(false)
                      setEditingAccount(null)
                      resetAccountForm()
                    }}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  {!editingAccount && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Currency
                      </label>
                      <select
                        value={accountForm.currency_id}
                        onChange={(e) => setAccountForm({ ...accountForm, currency_id: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="">Select currency</option>
                        {currencies.map((currency) => (
                          <option key={currency.id} value={currency.id}>
                            {currency.name} ({currency.code})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      value={accountForm.bank_name}
                      onChange={(e) => setAccountForm({ ...accountForm, bank_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter bank name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Number
                    </label>
                    <input
                      type="text"
                      value={accountForm.account_number}
                      onChange={(e) => setAccountForm({ ...accountForm, account_number: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter account number"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      value={accountForm.account_holder}
                      onChange={(e) => setAccountForm({ ...accountForm, account_holder: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter account holder name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Routing Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={accountForm.routing_number}
                      onChange={(e) => setAccountForm({ ...accountForm, routing_number: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter routing number"
                    />
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={editingAccount ? handleUpdateAccount : handleAddAccount}
                      className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700"
                    >
                      {editingAccount ? 'Update' : 'Add'} Account
                    </button>
                    <button
                      onClick={() => {
                        setShowAddAccount(false)
                        setEditingAccount(null)
                        resetAccountForm()
                      }}
                      className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Information */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start">
            <Shield className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
            <div className="text-sm">
              <p className="text-blue-900 font-medium">Security Information</p>
              <p className="text-blue-700 mt-1">
                Your bank account details are encrypted and stored securely. We never store sensitive information like PINs or passwords.
              </p>
            </div>
          </div>
        </div>
      </div>
    // </DashboardLayout>
  )
}

export default AccountPage