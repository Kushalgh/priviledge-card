"use client"

import { useEffect, useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { getCustomerByUid } from "@/lib/firestore-service"
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard"
import { redirect } from "next/navigation"
import type { Customer } from "@/lib/types"
import { Loader2 } from "lucide-react"

export default function MyCardPage() {
  const { appUser } = useAuth()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCustomer = async () => {
      if (!appUser) return

      try {
        const data = await getCustomerByUid(appUser.uid)
        setCustomer(data)
      } catch (error) {
        console.error("Error fetching customer:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchCustomer()
  }, [appUser])

  // Only customers can view this page
  if (appUser?.role !== "customer") {
    redirect("/dashboard")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return <CustomerDashboard customer={customer} />
}
