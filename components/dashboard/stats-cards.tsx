"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, CreditCard, AlertTriangle, CheckCircle } from "lucide-react"
import type { CardType } from "@/lib/types"

interface StatsCardsProps {
  totalCustomers: number
  activeCards: number
  onHoldCards: number
  expiredCards: number
  cardsByType: Record<CardType, number>
}

export const StatsCards = ({
  totalCustomers,
  activeCards,
  onHoldCards,
  expiredCards,
  cardsByType,
}: StatsCardsProps): JSX.Element => {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Total Customers</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{totalCustomers}</div>
          <p className="text-xs text-muted-foreground mt-1">All registered customers</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Active Cards</CardTitle>
          <CheckCircle className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{activeCards}</div>
          <p className="text-xs text-muted-foreground mt-1">Currently active privilege cards</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">On Hold</CardTitle>
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{onHoldCards}</div>
          <p className="text-xs text-muted-foreground mt-1">Cards temporarily suspended</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Expired</CardTitle>
          <CreditCard className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground">{expiredCards}</div>
          <p className="text-xs text-muted-foreground mt-1">Cards past expiry date</p>
        </CardContent>
      </Card>
    </div>
  )
}

export const CardTypeStats = ({ cardsByType }: { cardsByType: Record<CardType, number> }): JSX.Element => {
  const cardTypes: { type: CardType; label: string; color: string }[] = [
    { type: "platinum", label: "Platinum", color: "bg-platinum" },
    { type: "gold", label: "Gold", color: "bg-gold" },
    { type: "silver", label: "Silver", color: "bg-silver" },
    { type: "promoters", label: "Promoters", color: "bg-promoters" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-foreground">Cards by Type</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {cardTypes.map(({ type, label, color }) => (
            <div key={type} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${color}`} />
                <span className="text-sm font-medium text-foreground">{label}</span>
              </div>
              <span className="text-sm text-muted-foreground">{cardsByType[type]}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
