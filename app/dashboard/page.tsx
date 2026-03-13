"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { getDashboardStats, getCustomerByUid } from "@/lib/firestore-service"
import { StatsCards, CardTypeStats } from "@/components/dashboard/stats-cards"
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { Loader2 } from "lucide-react"
import type { CardType, Customer } from "@/lib/types"

interface DashboardStats {
  totalCustomers: number
  activeCards: number
  onHoldCards: number
  expiredCards: number
  cardsByType: Record<CardType, number>
}

export default function DashboardPage() {
  const { appUser, loading: authLoading } = useAuth()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Wait for auth to initialize
    if (authLoading) return

    const fetchData = async () => {
      // If no user profile found (e.g. auth error or not logged in), stop loading
      if (!appUser) {
        setLoading(false)
        return
      }

      try {
        if (appUser.role === "customer") {
          const customerData = await getCustomerByUid(appUser.uid)
          setCustomer(customerData)
        } else {
          const dashboardStats = await getDashboardStats()
          setStats(dashboardStats)
        }
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [appUser, authLoading])

  if (loading || authLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!appUser) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
        <p>Failed to load user profile.</p>
        <p className="text-sm mt-2">Please try refreshing the page or checking your internet connection.</p>
      </div>
    )
  }

  // Customer Dashboard
  if (appUser.role === "customer") {
    return <CustomerDashboard customer={customer} />
  }

  // Admin/Super Admin Dashboard
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, {appUser?.displayName}</p>
      </div>

      {stats && (
        <>
          <StatsCards
            totalCustomers={stats.totalCustomers}
            activeCards={stats.activeCards}
            onHoldCards={stats.onHoldCards}
            expiredCards={stats.expiredCards}
            cardsByType={stats.cardsByType}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <CardTypeStats cardsByType={stats.cardsByType} />
            <QuickActions />
          </div>

          {(appUser?.role === "super-admin" || appUser?.role === "admin") && (
            <RecentActivity showViewAll={appUser?.role === "super-admin"} />
          )}
        </>
      )}
    </div>
  )
}
