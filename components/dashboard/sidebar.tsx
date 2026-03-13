"use client"

import { useState, useEffect, type JSX } from "react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { subscribeToNotifications } from "@/lib/firestore-service"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Users,
  UserPlus,
  CreditCard,
  Activity,
  Settings,
  LogOut,
  Hotel,
  Bell,
  Shield,
  BarChart3,
  UserCog,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  roles: ("super-admin" | "admin" | "customer")[]
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["super-admin", "admin", "customer"],
  },
  {
    href: "/dashboard/customers",
    label: "Customers",
    icon: Users,
    roles: ["super-admin", "admin"],
  },
  {
    href: "/dashboard/add-customer",
    label: "Add Customer",
    icon: UserPlus,
    roles: ["super-admin", "admin"],
  },
  {
    href: "/dashboard/my-card",
    label: "My Card",
    icon: CreditCard,
    roles: ["customer"],
  },
  {
    href: "/dashboard/notifications",
    label: "Notifications",
    icon: Bell,
    roles: ["customer"],
  },
  {
    href: "/dashboard/activity-logs",
    label: "Activity Logs",
    icon: Activity,
    roles: ["super-admin"],
  },
  {
    href: "/dashboard/reports",
    label: "Reports",
    icon: BarChart3,
    roles: ["super-admin"],
  },
  {
    href: "/dashboard/users",
    label: "User Management",
    icon: UserCog,
    roles: ["super-admin"],
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: Settings,
    roles: ["super-admin", "admin", "customer"],
  },
]

export const Sidebar = (): JSX.Element => {
  const pathname = usePathname()
  const { appUser, signOut } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!appUser || appUser.role !== "customer") return

    const unsubscribe = subscribeToNotifications(appUser.uid, (notifications) => {
      const count = notifications.filter((n) => !n.read).length
      setUnreadCount(count)
    })

    return () => unsubscribe()
  }, [appUser])

  const filteredNavItems = navItems.filter((item) => appUser && item.roles.includes(appUser.role))

  const getRoleBadge = () => {
    if (!appUser) return null
    const roleColors = {
      "super-admin": "bg-destructive/10 text-destructive",
      admin: "bg-primary/10 text-primary",
      customer: "bg-secondary text-secondary-foreground",
    }
    const roleLabels = {
      "super-admin": "Super Admin",
      admin: "Admin",
      customer: "Customer",
    }
    return (
      <span className={cn("px-2 py-1 text-xs font-medium rounded-full", roleColors[appUser.role])}>
        {roleLabels[appUser.role]}
      </span>
    )
  }

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-card border-r border-border">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Hotel className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-foreground text-sm">Asian Buddha</h1>
            <p className="text-xs text-muted-foreground">Privilege Cards</p>
          </div>
        </div>

        {/* User Info */}
        <div className="px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{appUser?.displayName || "User"}</p>
              {getRoleBadge()}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="flex-1">{item.label}</span>
                {item.label === "Notifications" && unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-border">
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={signOut}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </Button>
        </div>
      </div>
    </aside>
  )
}
