"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { getAllCustomers, getActivityLogs, getDashboardStats } from "@/lib/firestore-service"
import type { Customer, ActivityLog, CardType } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, CreditCard, TrendingUp, Gift, Download, Calendar, PieChart, BarChart3 } from "lucide-react"
import { format, subDays, isAfter, parseISO } from "date-fns"
import { redirect } from "next/navigation"

const cardTypeColors: Record<CardType, string> = {
  platinum: "bg-slate-600",
  gold: "bg-amber-500",
  silver: "bg-slate-400",
  promoters: "bg-emerald-500",
}

export default function ReportsPage() {
  const { appUser, loading: authLoading } = useAuth()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [stats, setStats] = useState<{
    totalCustomers: number
    activeCards: number
    onHoldCards: number
    expiredCards: number
    cardsByType: Record<CardType, number>
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!authLoading && appUser?.role !== "super-admin") {
      redirect("/dashboard")
    }
  }, [appUser, authLoading])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [customersData, logsData, statsData] = await Promise.all([
          getAllCustomers(),
          getActivityLogs(1000),
          getDashboardStats(),
        ])
        setCustomers(customersData)
        setLogs(logsData)
        setStats(statsData)
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (appUser?.role === "super-admin") {
      fetchData()
    }
  }, [appUser])

  // Calculate privilege usage stats
  const getPrivilegeUsageStats = () => {
    const usage: Record<string, { total: number; used: number }> = {}

    customers.forEach((customer) => {
      customer.privileges.forEach((priv) => {
        if (!usage[priv.name]) {
          usage[priv.name] = { total: 0, used: 0 }
        }
        usage[priv.name].total += priv.totalQuantity
        usage[priv.name].used += priv.usedQuantity
      })
    })

    return Object.entries(usage)
      .map(([name, data]) => ({
        name,
        total: data.total,
        used: data.used,
        percentage: data.total > 0 ? Math.round((data.used / data.total) * 100) : 0,
      }))
      .sort((a, b) => b.percentage - a.percentage)
  }

  // Get recent activity count
  const getRecentActivityCount = (days: number) => {
    const cutoff = subDays(new Date(), days)
    return logs.filter((log) => isAfter(parseISO(log.timestamp), cutoff)).length
  }

  // Get customers expiring soon
  const getExpiringCustomers = () => {
    const thirtyDaysFromNow = new Date()
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)

    return customers.filter((c) => {
      const expiryDate = new Date(c.expiryDate)
      return expiryDate <= thirtyDaysFromNow && expiryDate > new Date()
    })
  }

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    )
  }

  const privilegeStats = getPrivilegeUsageStats()
  const expiringCustomers = getExpiringCustomers()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive overview of system performance</p>
        </div>
        <Button variant="outline" className="gap-2 bg-transparent">
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats?.totalCustomers || 0}</p>
                <p className="text-sm text-muted-foreground">Total Customers</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-3xl font-bold">{stats?.activeCards || 0}</p>
                <p className="text-sm text-muted-foreground">Active Cards</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-3xl font-bold">{getRecentActivityCount(7)}</p>
                <p className="text-sm text-muted-foreground">Activities (7d)</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center">
                <Calendar className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <p className="text-3xl font-bold">{expiringCustomers.length}</p>
                <p className="text-sm text-muted-foreground">Expiring Soon</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="cards" className="space-y-6">
        <TabsList>
          <TabsTrigger value="cards" className="gap-2">
            <PieChart className="w-4 h-4" />
            Card Distribution
          </TabsTrigger>
          <TabsTrigger value="privileges" className="gap-2">
            <Gift className="w-4 h-4" />
            Privilege Usage
          </TabsTrigger>
          <TabsTrigger value="expiring" className="gap-2">
            <Calendar className="w-4 h-4" />
            Expiring Cards
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cards">
          <Card>
            <CardHeader>
              <CardTitle>Card Distribution by Type</CardTitle>
              <CardDescription>Breakdown of all privilege cards by category</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {stats &&
                  (["platinum", "gold", "silver", "promoters"] as CardType[]).map((type) => {
                    const count = stats.cardsByType[type]
                    const percentage = stats.totalCustomers > 0 ? Math.round((count / stats.totalCustomers) * 100) : 0
                    return (
                      <div key={type} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-4 h-4 rounded ${cardTypeColors[type]}`} />
                            <span className="font-medium capitalize">{type}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold">{count}</span>
                            <span className="text-sm text-muted-foreground">({percentage}%)</span>
                          </div>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full ${cardTypeColors[type]} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
              </div>

              <div className="mt-8 pt-6 border-t border-border">
                <h4 className="font-semibold mb-4">Card Status Overview</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-emerald-500/10 text-center">
                    <p className="text-2xl font-bold text-emerald-600">{stats?.activeCards || 0}</p>
                    <p className="text-sm text-muted-foreground">Active</p>
                  </div>
                  <div className="p-4 rounded-lg bg-amber-500/10 text-center">
                    <p className="text-2xl font-bold text-amber-600">{stats?.onHoldCards || 0}</p>
                    <p className="text-sm text-muted-foreground">On Hold</p>
                  </div>
                  <div className="p-4 rounded-lg bg-destructive/10 text-center">
                    <p className="text-2xl font-bold text-destructive">{stats?.expiredCards || 0}</p>
                    <p className="text-sm text-muted-foreground">Expired</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privileges">
          <Card>
            <CardHeader>
              <CardTitle>Privilege Usage Statistics</CardTitle>
              <CardDescription>Track how privileges are being utilized across all cards</CardDescription>
            </CardHeader>
            <CardContent>
              {privilegeStats.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No privilege data available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {privilegeStats.map((priv) => (
                    <div key={priv.name} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{priv.name}</span>
                        <span className="text-muted-foreground">
                          {priv.used} / {priv.total} used ({priv.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-500"
                          style={{ width: `${priv.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expiring">
          <Card>
            <CardHeader>
              <CardTitle>Cards Expiring Within 30 Days</CardTitle>
              <CardDescription>{expiringCustomers.length} customers need renewal attention</CardDescription>
            </CardHeader>
            <CardContent>
              {expiringCustomers.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No cards expiring in the next 30 days</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {expiringCustomers.map((customer) => {
                    const daysRemaining = Math.ceil(
                      (new Date(customer.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
                    )
                    return (
                      <div
                        key={customer.id}
                        className="flex items-center justify-between p-4 rounded-lg border border-border"
                      >
                        <div>
                          <p className="font-medium">{customer.fullName}</p>
                          <p className="text-sm text-muted-foreground">
                            {customer.cardNumber} - {customer.email}
                          </p>
                        </div>
                        <div className="text-right">
                          <Badge
                            variant="outline"
                            className={
                              daysRemaining <= 7
                                ? "bg-destructive/10 text-destructive border-destructive/20"
                                : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            }
                          >
                            {daysRemaining} days left
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            Expires: {format(new Date(customer.expiryDate), "MMM d, yyyy")}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
