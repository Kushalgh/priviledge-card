"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import {
  type User,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updatePassword,
} from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"
import { firebaseAuth, firebaseDb } from "./firebase"
import type { AppUser } from "./types"
import type { JSX } from "react/jsx-runtime" // Import JSX to fix the undeclared variable error

interface AuthContextType {
  user: User | null
  appUser: AppUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  changePassword: (newPassword: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export const AuthProvider = ({ children }: AuthProviderProps): JSX.Element => {
  const [user, setUser] = useState<User | null>(null)
  const [appUser, setAppUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      setUser(firebaseUser)

      if (firebaseUser) {
        // Fetch user data from Firestore
        try {
          console.log("Fetching user data for UID:", firebaseUser.uid)
          const userDoc = await getDoc(doc(firebaseDb, "users", firebaseUser.uid))
          if (userDoc.exists()) {
            setAppUser(userDoc.data() as AppUser)
          } else {
            setAppUser(null)
          }
        } catch (error) {
          console.error("Error fetching user data:", error)
          setAppUser(null)
        }
      } else {
        setAppUser(null)
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const signIn = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(firebaseAuth, email, password)
  }

  const signOut = async (): Promise<void> => {
    await firebaseSignOut(firebaseAuth)
    setUser(null)
    setAppUser(null)
  }

  const changePassword = async (newPassword: string): Promise<void> => {
    if (!user) throw new Error("No user logged in")
    await updatePassword(user, newPassword)
  }

  const value: AuthContextType = {
    user,
    appUser,
    loading,
    signIn,
    signOut,
    changePassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
