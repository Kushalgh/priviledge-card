"use client"

import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { UserPlus, Users, BarChart3, Settings } from "lucide-react"

const actions = [
  {
    href: "/dashboard/add-customer",
    label: "Add Customer",
    description: "Register new privilege card",
    icon: UserPlus,
    color: "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20",
  },
  {
    href: "/dashboard/customers",
    label: "View Customers",
    description: "Manage existing customers",
    icon: Users,
    color: "bg-primary/10 text-primary hover:bg-primary/20",
  },
  {
    href: "/dashboard/reports",
    label: "View Reports",
    description: "Analytics & statistics",
    icon: BarChart3,
    color: "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20",
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    description: "Account settings",
    icon: Settings,
    color: "bg-muted text-muted-foreground hover:bg-muted/80",
  },
]

export const QuickActions = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-foreground">Quick Actions</CardTitle>
        <CardDescription>Common tasks and shortcuts</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const Icon = action.icon
            return (
              <Link key={action.href} href={action.href}>
                <Button
                  variant="ghost"
                  className={`w-full h-auto flex-col items-start p-4 ${action.color} transition-colors`}
                >
                  <Icon className="w-5 h-5 mb-2" />
                  <span className="font-medium">{action.label}</span>
                  <span className="text-xs opacity-70 font-normal">{action.description}</span>
                </Button>
              </Link>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
