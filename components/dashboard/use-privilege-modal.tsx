"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { usePrivilege as applyPrivilege } from "@/lib/firestore-service"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { Customer, PrivilegeItem } from "@/lib/types"
import { Loader2, Gift, Minus, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import type { JSX } from "react"

interface UsePrivilegeModalProps {
  customer: Customer
  open: boolean
  onClose: () => void
}

const UsePrivilegeModal = ({ customer, open, onClose }: UsePrivilegeModalProps): JSX.Element => {
  const [selectedPrivilege, setSelectedPrivilege] = useState<PrivilegeItem | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { appUser, user } = useAuth()
  const { toast } = useToast()

  const availablePrivileges = customer.privileges.filter((p) => {
    if (p.isPercentageDiscount) return true // Discount privileges are always available
    return p.totalQuantity - p.usedQuantity > 0
  })

  const handleUsePrivilege = async () => {
    if (!selectedPrivilege || (!appUser && !user)) return
    
    const uid = user?.uid || appUser?.uid
    const displayName = appUser?.displayName || user?.displayName || "Admin"

    if (!uid) return

    setIsSubmitting(true)

    try {
      await applyPrivilege(customer.id, selectedPrivilege.id, quantity, uid, displayName)

      toast({
        title: "Privilege Used",
        description: `${quantity}x ${selectedPrivilege.name} has been used for ${customer.fullName}`,
      })

      onClose()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to use privilege"
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={() => {
        setSelectedPrivilege(null)
        setQuantity(1)
        onClose()
      }}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Gift className="w-5 h-5 text-primary" />
            Use Privilege
          </DialogTitle>
          <DialogDescription>Select a privilege to use for {customer.fullName}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Privilege Selection */}
          <div className="space-y-2">
            <Label>Select Privilege</Label>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {availablePrivileges.map((privilege) => {
                const remaining = privilege.totalQuantity - privilege.usedQuantity
                const isSelected = selectedPrivilege?.id === privilege.id

                return (
                  <div
                    key={privilege.id}
                    onClick={() => {
                      setSelectedPrivilege(privilege)
                      setQuantity(1)
                    }}
                    className={cn(
                      "p-3 rounded-lg border cursor-pointer transition-all",
                      isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
                    )}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-foreground">{privilege.name}</p>
                        <p className="text-xs text-muted-foreground">{privilege.description}</p>
                      </div>
                      {privilege.isPercentageDiscount ? (
                        <Badge variant="secondary">{privilege.discountPercentage}%</Badge>
                      ) : (
                        <Badge variant="outline">{remaining} left</Badge>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Quantity Selector (for non-discount privileges) */}
          {selectedPrivilege && !selectedPrivilege.isPercentageDiscount && (
            <div className="space-y-2">
              <Label>Quantity to Use</Label>
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => {
                    const val = Number.parseInt(e.target.value) || 1
                    const max = selectedPrivilege.totalQuantity - selectedPrivilege.usedQuantity
                    setQuantity(Math.min(Math.max(1, val), max))
                  }}
                  className="w-20 text-center"
                  min={1}
                  max={selectedPrivilege.totalQuantity - selectedPrivilege.usedQuantity}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => {
                    const max = selectedPrivilege.totalQuantity - selectedPrivilege.usedQuantity
                    setQuantity(Math.min(quantity + 1, max))
                  }}
                  disabled={quantity >= selectedPrivilege.totalQuantity - selectedPrivilege.usedQuantity}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Confirmation */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1 bg-transparent" onClick={onClose}>
              Cancel
            </Button>
            <Button
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={handleUsePrivilege}
              disabled={!selectedPrivilege || isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Confirm Use"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default UsePrivilegeModal
