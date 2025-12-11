"use client"

import { useState, useEffect } from "react"
import { getAllCustomers } from "@/lib/firestore-service"
import { getCardTypeDisplayName, getRemainingDays } from "@/lib/privileges-config"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Loader2, Search, MoreHorizontal, Eye, Gift, Pause, Play, Trash2 } from "lucide-react"
import type { Customer } from "@/lib/types"
import { cn } from "@/lib/utils"
import CustomerDetailsModal from "./customer-details-modal"
import UsePrivilegeModal from "./use-privilege-modal"
import ConfirmActionModal from "./confirm-action-modal"

export const CustomersList = (): JSX.Element => {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showPrivilegeModal, setShowPrivilegeModal] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [confirmAction, setConfirmAction] = useState<"hold" | "activate" | "delete" | null>(null)
  const { appUser } = useAuth()

  const fetchCustomers = async () => {
    try {
      const data = await getAllCustomers()
      setCustomers(data)
      setFilteredCustomers(data)
    } catch (error) {
      console.error("Error fetching customers:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCustomers()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const filtered = customers.filter(
        (customer) =>
          customer.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          customer.cardNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          customer.phoneNo.includes(searchQuery),
      )
      setFilteredCustomers(filtered)
    } else {
      setFilteredCustomers(customers)
    }
  }, [searchQuery, customers])

  const getStatusBadge = (customer: Customer) => {
    const remainingDays = getRemainingDays(customer.expiryDate)
    const isExpired = remainingDays <= 0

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
    return (
      <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
        Active
      </Badge>
    )
  }

  const getCardTypeBadge = (cardType: string) => {
    const colors: Record<string, string> = {
      platinum: "bg-slate-200 text-slate-800",
      gold: "bg-yellow-100 text-yellow-800",
      silver: "bg-gray-200 text-gray-800",
      promoters: "bg-primary/10 text-primary",
    }
    return (
      <Badge className={cn("capitalize", colors[cardType])}>
        {getCardTypeDisplayName(cardType as Customer["cardType"])}
      </Badge>
    )
  }

  const handleAction = (customer: Customer, action: "hold" | "activate" | "delete") => {
    setSelectedCustomer(customer)
    setConfirmAction(action)
    setShowConfirmModal(true)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <CardTitle className="text-foreground">All Customers ({customers.length})</CardTitle>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, phone, or card number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Card Number</TableHead>
                  <TableHead>Card Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Days Left</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No customers found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCustomers.map((customer) => {
                    const remainingDays = getRemainingDays(customer.expiryDate)
                    return (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium text-foreground">{customer.fullName}</p>
                            <p className="text-sm text-muted-foreground">{customer.email}</p>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{customer.cardNumber}</TableCell>
                        <TableCell>{getCardTypeBadge(customer.cardType)}</TableCell>
                        <TableCell>{getStatusBadge(customer)}</TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              remainingDays <= 0
                                ? "text-destructive"
                                : remainingDays <= 30
                                  ? "text-yellow-600"
                                  : "text-foreground",
                            )}
                          >
                            {remainingDays <= 0 ? "Expired" : `${remainingDays} days`}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedCustomer(customer)
                                  setShowDetailsModal(true)
                                }}
                              >
                                <Eye className="w-4 h-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setSelectedCustomer(customer)
                                  setShowPrivilegeModal(true)
                                }}
                                disabled={customer.cardStatus === "on-hold"}
                              >
                                <Gift className="w-4 h-4 mr-2" />
                                Use Privilege
                              </DropdownMenuItem>
                              {appUser?.role === "super-admin" && (
                                <>
                                  {customer.cardStatus === "on-hold" ? (
                                    <DropdownMenuItem onClick={() => handleAction(customer, "activate")}>
                                      <Play className="w-4 h-4 mr-2" />
                                      Reactivate Card
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem onClick={() => handleAction(customer, "hold")}>
                                      <Pause className="w-4 h-4 mr-2" />
                                      Hold Card
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem
                                    onClick={() => handleAction(customer, "delete")}
                                    className="text-destructive"
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Customer
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      {selectedCustomer && (
        <>
          <CustomerDetailsModal
            customer={selectedCustomer}
            open={showDetailsModal}
            onClose={() => setShowDetailsModal(false)}
          />
          <UsePrivilegeModal
            customer={selectedCustomer}
            open={showPrivilegeModal}
            onClose={() => {
              setShowPrivilegeModal(false)
              fetchCustomers()
            }}
          />
          <ConfirmActionModal
            customer={selectedCustomer}
            action={confirmAction}
            open={showConfirmModal}
            onClose={() => {
              setShowConfirmModal(false)
              fetchCustomers()
            }}
          />
        </>
      )}
    </>
  )
}
