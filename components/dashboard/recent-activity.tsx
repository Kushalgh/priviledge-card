"use client"

import { useEffect, useState } from "react"
import { getActivityLogs } from "@/lib/firestore-service"
import type { ActivityLog } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { UserPlus, Edit, Gift, PauseCircle, PlayCircle, Trash2, Key, Activity } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import type { JSX } from "react"

const actionIcons: Record<string, JSX.Element> = {
  customer_added: <UserPlus className="w-4 h-4" />,
  customer_edited: <Edit className="w-4 h-4" />,
  privilege_used: <Gift className="w-4 h-4" />,
  card_held: <PauseCircle className="w-4 h-4" />,
  card_activated: <PlayCircle className="w-4 h-4" />,
  customer_deleted: <Trash2 className="w-4 h-4" />,
  password_changed: <Key className="w-4 h-4" />,
}

const actionColors: Record<string, string> = {
  customer_added: "bg-emerald-500/10 text-emerald-600",
  customer_edited: "bg-blue-500/10 text-blue-600",
  privilege_used: "bg-amber-500/10 text-amber-600",
  card_held: "bg-destructive/10 text-destructive",
  card_activated: "bg-emerald-500/10 text-emerald-600",
  customer_deleted: "bg-destructive/10 text-destructive",
  password_changed: "bg-purple-500/10 text-purple-600",
}

interface RecentActivityProps {
  showViewAll?: boolean
}

export const RecentActivity = ({ showViewAll = true }: RecentActivityProps) => {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await getActivityLogs(5)
        setLogs(data)
      } catch (error) {
        console.error("Error fetching logs:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchLogs()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest system activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="w-8 h-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Activity className="w-5 h-5 text-primary" />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest system activities</CardDescription>
        </div>
        {showViewAll && (
          <Link href="/dashboard/activity-logs">
            <Button variant="outline" size="sm" className="bg-transparent">
              View All
            </Button>
          </Link>
        )}
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Activity className="w-10 h-10 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start gap-3">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${actionColors[log.action]}`}
                >
                  {actionIcons[log.action]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground line-clamp-1">{log.details}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted-foreground">by {log.performedByName}</span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
