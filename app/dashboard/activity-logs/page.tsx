"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { getActivityLogs } from "@/lib/firestore-service"
import type { ActivityLog } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { UserPlus, Edit, Gift, PauseCircle, PlayCircle, Trash2, Key, Search, Activity, Filter } from "lucide-react"
import { format } from "date-fns"
import { redirect } from "next/navigation"

const actionIcons: Record<string, React.ReactNode> = {
  customer_added: <UserPlus className="w-4 h-4" />,
  customer_edited: <Edit className="w-4 h-4" />,
  privilege_used: <Gift className="w-4 h-4" />,
  card_held: <PauseCircle className="w-4 h-4" />,
  card_activated: <PlayCircle className="w-4 h-4" />,
  customer_deleted: <Trash2 className="w-4 h-4" />,
  password_changed: <Key className="w-4 h-4" />,
}

const actionLabels: Record<string, string> = {
  customer_added: "Customer Added",
  customer_edited: "Customer Edited",
  privilege_used: "Privilege Used",
  card_held: "Card Held",
  card_activated: "Card Activated",
  customer_deleted: "Customer Deleted",
  password_changed: "Password Changed",
}

const actionColors: Record<string, string> = {
  customer_added: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  customer_edited: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  privilege_used: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  card_held: "bg-destructive/10 text-destructive border-destructive/20",
  card_activated: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
  customer_deleted: "bg-destructive/10 text-destructive border-destructive/20",
  password_changed: "bg-purple-500/10 text-purple-600 border-purple-500/20",
}

export default function ActivityLogsPage() {
  const { appUser, loading: authLoading } = useAuth()
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [actionFilter, setActionFilter] = useState<string>("all")

  useEffect(() => {
    if (!authLoading && appUser?.role !== "super-admin") {
      redirect("/dashboard")
    }
  }, [appUser, authLoading])

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await getActivityLogs(500)
        setLogs(data)
        setFilteredLogs(data)
      } catch (error) {
        console.error("Error fetching logs:", error)
      } finally {
        setLoading(false)
      }
    }

    if (appUser?.role === "super-admin") {
      fetchLogs()
    }
  }, [appUser])

  useEffect(() => {
    let filtered = logs

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (log) =>
          log.performedByName.toLowerCase().includes(term) ||
          log.targetCustomerName?.toLowerCase().includes(term) ||
          log.details.toLowerCase().includes(term),
      )
    }

    if (actionFilter !== "all") {
      filtered = filtered.filter((log) => log.action === actionFilter)
    }

    setFilteredLogs(filtered)
  }, [searchTerm, actionFilter, logs])

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-4">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-48" />
        </div>
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Activity Logs</h1>
        <p className="text-muted-foreground">Track all system activities and changes</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or details..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Actions</SelectItem>
                  <SelectItem value="customer_added">Customer Added</SelectItem>
                  <SelectItem value="customer_edited">Customer Edited</SelectItem>
                  <SelectItem value="privilege_used">Privilege Used</SelectItem>
                  <SelectItem value="card_held">Card Held</SelectItem>
                  <SelectItem value="card_activated">Card Activated</SelectItem>
                  <SelectItem value="customer_deleted">Customer Deleted</SelectItem>
                  <SelectItem value="password_changed">Password Changed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Activity className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{logs.length}</p>
                <p className="text-xs text-muted-foreground">Total Activities</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{logs.filter((l) => l.action === "customer_added").length}</p>
                <p className="text-xs text-muted-foreground">Customers Added</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Gift className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{logs.filter((l) => l.action === "privilege_used").length}</p>
                <p className="text-xs text-muted-foreground">Privileges Used</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
                <PauseCircle className="w-5 h-5 text-destructive" />
              </div>
              <div>
                <p className="text-2xl font-bold">{logs.filter((l) => l.action === "card_held").length}</p>
                <p className="text-xs text-muted-foreground">Cards Held</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Timeline */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Timeline</CardTitle>
          <CardDescription>
            Showing {filteredLogs.length} of {logs.length} activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No activity logs found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex gap-4 p-4 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      actionColors[log.action]
                    }`}
                  >
                    {actionIcons[log.action]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="outline" className={actionColors[log.action]}>
                            {actionLabels[log.action]}
                          </Badge>
                          <span className="text-xs text-muted-foreground">by {log.performedByName}</span>
                        </div>
                        <p className="text-sm text-foreground mt-1">{log.details}</p>
                        {log.targetCustomerName && (
                          <p className="text-xs text-muted-foreground mt-1">Customer: {log.targetCustomerName}</p>
                        )}
                      </div>
                      <time className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(log.timestamp), "MMM d, yyyy 'at' h:mm a")}
                      </time>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
