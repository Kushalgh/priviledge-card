"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { getCardTypeDisplayName, getRemainingDays } from "@/lib/privileges-config"
import type { Customer } from "@/lib/types"
import { User, MapPin, CreditCard, Calendar, Phone, Mail, Briefcase, Gift } from "lucide-react"
import { cn } from "@/lib/utils"
import type { JSX } from "react"

interface CustomerDetailsModalProps {
  customer: Customer
  open: boolean
  onClose: () => void
}

export const CustomerDetailsModal = ({ customer, open, onClose }: CustomerDetailsModalProps): JSX.Element => {
  const remainingDays = getRemainingDays(customer.expiryDate)
  const isExpired = remainingDays <= 0

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <User className="w-5 h-5 text-primary" />
            Customer Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Card Info */}
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-4">
              <CreditCard className="w-8 h-8 text-primary" />
              <div>
                <p className="font-mono font-bold text-lg text-foreground">{customer.cardNumber}</p>
                <Badge className="mt-1 capitalize">{getCardTypeDisplayName(customer.cardType)}</Badge>
              </div>
            </div>
            <div className="text-right">
              <Badge
                variant={customer.cardStatus === "on-hold" ? "outline" : isExpired ? "destructive" : "default"}
                className={cn(
                  customer.cardStatus === "on-hold" && "bg-yellow-100 text-yellow-800 border-yellow-300",
                  customer.cardStatus === "active" && !isExpired && "bg-green-100 text-green-800 border-green-300",
                )}
              >
                {customer.cardStatus === "on-hold" ? "On Hold" : isExpired ? "Expired" : "Active"}
              </Badge>
              <p className="text-sm text-muted-foreground mt-1">
                {remainingDays > 0 ? `${remainingDays} days left` : "Expired"}
              </p>
            </div>
          </div>

          {/* Personal Info */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Personal Information
              </h4>
              <div className="space-y-2 text-sm">
                <p>
                  <span className="text-muted-foreground">Name:</span>{" "}
                  <span className="font-medium text-foreground">{customer.fullName}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3 h-3 text-muted-foreground" />
                  <span className="text-foreground">{customer.email}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3 h-3 text-muted-foreground" />
                  <span className="text-foreground">{customer.phoneNo}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Briefcase className="w-3 h-3 text-muted-foreground" />
                  <span className="text-foreground">{customer.occupation}</span>
                </p>
                <p>
                  <span className="text-muted-foreground">Gender:</span>{" "}
                  <span className="capitalize text-foreground">{customer.gender}</span>
                </p>
                <p>
                  <span className="text-muted-foreground">DOB (BS):</span>{" "}
                  <span className="text-foreground">{customer.dobBS}</span>
                </p>
                <p>
                  <span className="text-muted-foreground">DOB (AD):</span>{" "}
                  <span className="text-foreground">{new Date(customer.dobAD).toLocaleDateString()}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                Address
              </h4>
              <div className="space-y-1 text-sm text-foreground">
                <p>{customer.address.street}</p>
                <p>
                  Ward {customer.address.ward}, {customer.address.municipality}
                </p>
                <p>
                  {customer.address.district}, {customer.address.province}
                </p>
                <p>{customer.address.country}</p>
              </div>

              <h4 className="font-medium text-foreground flex items-center gap-2 mt-4">
                <Calendar className="w-4 h-4 text-primary" />
                Card Validity
              </h4>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="text-muted-foreground">Activated:</span>{" "}
                  <span className="text-foreground">{new Date(customer.activationDate).toLocaleDateString()}</span>
                </p>
                <p>
                  <span className="text-muted-foreground">Expires:</span>{" "}
                  <span className="text-foreground">{new Date(customer.expiryDate).toLocaleDateString()}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Privileges */}
          <div className="space-y-3">
            <h4 className="font-medium text-foreground flex items-center gap-2">
              <Gift className="w-4 h-4 text-primary" />
              Privileges
            </h4>
            <div className="space-y-4">
              {customer.privileges.map((privilege) => {
                const remaining = privilege.totalQuantity - privilege.usedQuantity
                const usagePercentage = (privilege.usedQuantity / privilege.totalQuantity) * 100

                return (
                  <div key={privilege.id} className="space-y-2 p-3 bg-muted rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium text-foreground">{privilege.name}</p>
                        <p className="text-xs text-muted-foreground">{privilege.description}</p>
                      </div>
                      <div className="text-right">
                        {privilege.isPercentageDiscount ? (
                          <Badge variant="secondary">{privilege.discountPercentage}% Off</Badge>
                        ) : (
                          <span className="text-sm font-medium text-foreground">
                            {remaining} / {privilege.totalQuantity}
                          </span>
                        )}
                      </div>
                    </div>
                    {!privilege.isPercentageDiscount && <Progress value={100 - usagePercentage} className="h-2" />}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Signature */}
          {customer.signature && (
            <div className="space-y-2">
              <h4 className="font-medium text-foreground">Signature</h4>
              <div className="border rounded-lg p-2 bg-white">
                <img src={customer.signature || "/placeholder.svg"} alt="Customer Signature" className="max-h-24" />
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default CustomerDetailsModal
