"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CreditCard, Calendar, Clock, Gift } from "lucide-react"
import { getRemainingDays, getCardTypeDisplayName } from "@/lib/privileges-config"
import type { Customer } from "@/lib/types"
import { cn } from "@/lib/utils"

interface CustomerDashboardProps {
  customer: Customer | null
}

export const CustomerDashboard = ({ customer }: CustomerDashboardProps): JSX.Element => {
  if (!customer) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No card information found.</p>
      </div>
    )
  }

  const remainingDays = getRemainingDays(customer.expiryDate)
  const isExpiringSoon = remainingDays <= 30 && remainingDays > 0
  const isExpired = remainingDays <= 0

  const getStatusBadge = () => {
    if (customer.cardStatus === "on-hold") {
      return (
        <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
          On Hold
        </Badge>
      )
    }
    if (isExpired) {
      return <Badge variant="destructive">Expired</Badge>
    }
    return <Badge className="bg-green-100 text-green-800 border-green-300">Active</Badge>
  }

  const getCardTypeColor = () => {
    const colors = {
      platinum: "from-slate-400 to-slate-600",
      gold: "from-yellow-400 to-yellow-600",
      silver: "from-gray-300 to-gray-500",
      promoters: "from-primary to-primary/80",
    }
    return colors[customer.cardType]
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">My Privilege Card</h1>
        <p className="text-muted-foreground mt-1">View your card details and privileges</p>
      </div>

      {/* Card Display */}
      <Card className={cn("overflow-hidden bg-gradient-to-br text-white", getCardTypeColor())}>
        <CardContent className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm opacity-80">Asian Buddha Hotel</p>
              <p className="text-lg font-bold mt-1">{getCardTypeDisplayName(customer.cardType)} Card</p>
            </div>
            <CreditCard className="w-8 h-8 opacity-80" />
          </div>
          <div className="mt-6">
            <p className="text-2xl font-mono tracking-wider">{customer.cardNumber}</p>
          </div>
          <div className="mt-4 flex justify-between items-end">
            <div>
              <p className="text-xs opacity-80">Card Holder</p>
              <p className="font-medium">{customer.fullName}</p>
            </div>
            <div className="text-right">
              <p className="text-xs opacity-80">Valid Until</p>
              <p className="font-medium">
                {new Date(customer.expiryDate).toLocaleDateString("en-US", {
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Card Status */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Status</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>{getStatusBadge()}</CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Days Remaining</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div
              className={cn(
                "text-2xl font-bold",
                isExpired ? "text-destructive" : isExpiringSoon ? "text-yellow-600" : "text-foreground",
              )}
            >
              {isExpired ? "Expired" : `${remainingDays} days`}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Activated On</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-medium text-foreground">
              {new Date(customer.activationDate).toLocaleDateString("en-US", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Privileges */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Gift className="w-5 h-5 text-secondary" />
            My Privileges
          </CardTitle>
          <CardDescription>Track your privilege usage</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {customer.privileges.map((privilege) => {
              const remaining = privilege.totalQuantity - privilege.usedQuantity
              const usagePercentage = (privilege.usedQuantity / privilege.totalQuantity) * 100

              return (
                <div key={privilege.id} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-foreground">{privilege.name}</p>
                      <p className="text-sm text-muted-foreground">{privilege.description}</p>
                    </div>
                    <div className="text-right">
                      {privilege.isPercentageDiscount ? (
                        <Badge variant="secondary">{privilege.discountPercentage}% Off</Badge>
                      ) : (
                        <span className="text-sm font-medium text-foreground">
                          {remaining} / {privilege.totalQuantity} left
                        </span>
                      )}
                    </div>
                  </div>
                  {!privilege.isPercentageDiscount && <Progress value={100 - usagePercentage} className="h-2" />}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
