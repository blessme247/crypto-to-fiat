"use client"

import { User } from '@supabase/supabase-js'
import React, { createContext, useContext, useEffect, useState } from 'react'
import { JwtPayload } from '@supabase/supabase-js'
// import { supabase } from '@/lib/supabase'
// import {toast} from "sonner"
import { use } from 'react';
import { createClient } from '@/lib/supabase/client';

interface AuthContextType {
  user: JwtPayload  | null
   setUser: React.Dispatch<React.SetStateAction<JwtPayload | null>>
//   loading: boolean
//   signIn: (email: string, password: string) => Promise<void>
//   signUp: (email: string, password: string, fullName?: string) => Promise<void>
//   signOut: () => Promise<void>
//   resetPassword: (email: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children, userPromise }: { children: React.ReactNode, userPromise: Promise<JwtPayload  | null> }) {
  const initialUser = use(userPromise)
  const [user, setUser] = useState<JwtPayload  | null>(initialUser)
  // const [loading, setLoading] = useState(true)

  
  //   // Load user on mount
  // useEffect(() => {
  //   async function loadUser() {
  //     const supabase = await createClient();
  //     try {
  //       const { data: { user } } = await supabase.auth.getUser()
  //       console.log(user, "user in getProfile")
  //       // setUser(user)
  //     } catch (error) {
  //       console.error('Error loading user:', error)
  //     } finally {
  //       setLoading(false)
  //     }
  //   }
  //   loadUser()

  //   // Set up auth listener
  //   // const { data: { subscription } } = supabase.auth.onAuthStateChange(
  //   //   (_event, session) => {
  //   //     setUser(session?.user || null)
  //   //     setLoading(false)
  //   //   }
  //   // )

  //   // return () => subscription.unsubscribe()
  // }, [])

//   const signIn = async (email: string, password: string) => {
//     setLoading(true)
//     try {
//       const { error } = await supabase.auth.signInWithPassword({ email, password })
//       if (error) throw error
//       toast.success('Signed in successfully!')
//     } catch (error: any) {
//       toast.error(error.message || 'Failed to sign in')
//       throw error
//     } finally {
//       setLoading(false)
//     }
//   }

//   const signUp = async (email: string, password: string, fullName?: string) => {
//     setLoading(true)
//     try {
//       const { data, error } = await supabase.auth.signUp({
//         email,
//         password,
//         options: {
//           data: {
//             full_name: fullName || ''
//           }
//         }
//       })
      
//       if (error) throw error
      
//       if (data.user) {
//         // Create profile
//         const { error: profileError } = await supabase
//           .from('profiles')
//           .insert({
//             id: data.user.id,
//             email: data.user.email!,
//             full_name: fullName || ''
//           })
        
//         if (profileError) {
//           console.error('Profile creation error:', profileError)
//         }
//       }
      
//       toast.success('Account created successfully! Please check your email to verify your account.')
//     } catch (error: any) {
//       toast.error(error.message || 'Failed to sign up')
//       throw error
//     } finally {
//       setLoading(false)
//     }
//   }

//   const signOut = async () => {
//     setLoading(true)
//     try {
//       const { error } = await supabase.auth.signOut()
//       if (error) throw error
//       toast.success('Signed out successfully!')
//     } catch (error: any) {
//       toast.error(error.message || 'Failed to sign out')
//       throw error
//     } finally {
//       setLoading(false)
//     }
//   }

//   const resetPassword = async (email: string) => {
//     try {
//       const { error } = await supabase.auth.resetPasswordForEmail(email, {
//         redirectTo: `${window.location.origin}/reset-password`
//       })
//       if (error) throw error
//       toast.success('Password reset email sent!')
//     } catch (error: any) {
//       toast.error(error.message || 'Failed to send reset email')
//       throw error
//     }
//   }

  return (
    <AuthContext.Provider value={{
      user,
     setUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}