"use client"

import { useAuth } from "@/lib/auth-context"
import { CustomersList } from "@/components/dashboard/customers-list"
import { redirect } from "next/navigation"

export default function CustomersPage() {
  const { appUser } = useAuth()

  // Only admins and super-admins can view customers
  if (appUser?.role === "customer") {
    redirect("/dashboard")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Customers</h1>
        <p className="text-muted-foreground mt-1">Manage all privilege card customers</p>
      </div>

      <CustomersList />
    </div>
  )
}
