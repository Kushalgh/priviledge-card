"use client"

import { useAuth } from "@/lib/auth-context"
import { AddCustomerForm } from "@/components/dashboard/add-customer-form"
import { redirect } from "next/navigation"

export default function AddCustomerPage() {
  const { appUser } = useAuth()

  // Only admins and super-admins can add customers
  if (appUser?.role === "customer") {
    redirect("/dashboard")
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Add New Customer</h1>
        <p className="text-muted-foreground mt-1">Register a new privilege card customer</p>
      </div>

      <AddCustomerForm />
    </div>
  )
}
