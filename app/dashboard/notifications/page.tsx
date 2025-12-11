"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { getNotifications, markNotificationAsRead } from "@/lib/firestore-service"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { redirect } from "next/navigation"
import type { Notification } from "@/lib/types"
import { Loader2, Bell, BellOff, Check, CreditCard, Gift, AlertTriangle, CheckCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import type { JSX } from "react/jsx-runtime"

export default function NotificationsPage() {
  const { appUser } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  // Only customers can view this page
  if (appUser?.role !== "customer") {
    redirect("/dashboard")
  }

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!appUser) return

      try {
        const data = await getNotifications(appUser.uid)
        setNotifications(data)
      } catch (error) {
        console.error("Error fetching notifications:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()
  }, [appUser])

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId)
      setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)))
    } catch (error) {
      console.error("Error marking notification as read:", error)
    }
  }

  const getNotificationIcon = (type: Notification["type"]): JSX.Element => {
    const icons = {
      account_activation: <CheckCircle className="w-5 h-5 text-green-500" />,
      account_expiry: <AlertTriangle className="w-5 h-5 text-destructive" />,
      privilege_used: <Gift className="w-5 h-5 text-primary" />,
      card_on_hold: <AlertTriangle className="w-5 h-5 text-yellow-500" />,
      card_reactivated: <CreditCard className="w-5 h-5 text-green-500" />,
    }
    return icons[type]
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground mt-1">Stay updated with your card activities</p>
        </div>
        {unreadCount > 0 && <Badge variant="secondary">{unreadCount} unread</Badge>}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Bell className="w-5 h-5 text-primary" />
            All Notifications
          </CardTitle>
          <CardDescription>
            {notifications.length === 0
              ? "No notifications yet"
              : `${notifications.length} notification${notifications.length !== 1 ? "s" : ""}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <div className="text-center py-8">
              <BellOff className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No notifications to display</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    "flex items-start gap-4 p-4 rounded-lg border transition-colors",
                    notification.read ? "bg-background" : "bg-muted/50 border-primary/20",
                  )}
                >
                  <div className="mt-0.5">{getNotificationIcon(notification.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={cn("font-medium", notification.read ? "text-foreground" : "text-foreground")}>
                          {notification.title}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {!notification.read && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleMarkAsRead(notification.id)}
                          className="shrink-0"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Mark read
                        </Button>
                      )}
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
