"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { updateCardStatus, deleteCustomer } from "@/lib/firestore-service"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { Customer } from "@/lib/types"
import { Loader2, AlertTriangle, Pause, Play, Trash2 } from "lucide-react"
import type { JSX } from "react/jsx-runtime"

interface ConfirmActionModalProps {
  customer: Customer
  action: "hold" | "activate" | "delete" | null
  open: boolean
  onClose: () => void
}

const ConfirmActionModal = ({ customer, action, open, onClose }: ConfirmActionModalProps): JSX.Element => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { appUser, user } = useAuth()
  const { toast } = useToast()

  const getActionDetails = () => {
    switch (action) {
      case "hold":
        return {
          title: "Hold Card",
          description: `Are you sure you want to hold the privilege card for ${customer.fullName}? They will not be able to use any privileges until the card is reactivated.`,
          icon: Pause,
          buttonText: "Hold Card",
          buttonClass: "bg-yellow-600 hover:bg-yellow-700 text-white",
        }
      case "activate":
        return {
          title: "Reactivate Card",
          description: `Are you sure you want to reactivate the privilege card for ${customer.fullName}?`,
          icon: Play,
          buttonText: "Reactivate Card",
          buttonClass: "bg-green-600 hover:bg-green-700 text-white",
        }
      case "delete":
        return {
          title: "Delete Customer",
          description: `Are you sure you want to permanently delete ${customer.fullName}? This action cannot be undone.`,
          icon: Trash2,
          buttonText: "Delete Customer",
          buttonClass: "bg-destructive hover:bg-destructive/90 text-destructive-foreground",
        }
      default:
        return null
    }
  }

  const handleConfirm = async () => {
    if (!action || (!appUser && !user)) return
    
    const uid = user?.uid || appUser?.uid
    const displayName = appUser?.displayName || user?.displayName || "Admin"

    if (!uid) return

    setIsSubmitting(true)

    try {
      if (action === "hold") {
        await updateCardStatus(customer.id, "on-hold", uid, displayName)
        toast({
          title: "Card On Hold",
          description: `${customer.fullName}'s card has been placed on hold.`,
        })
      } else if (action === "activate") {
        await updateCardStatus(customer.id, "active", uid, displayName)
        toast({
          title: "Card Reactivated",
          description: `${customer.fullName}'s card has been reactivated.`,
        })
      } else if (action === "delete") {
        await deleteCustomer(customer.id, uid, displayName)
        toast({
          title: "Customer Deleted",
          description: `${customer.fullName} has been permanently deleted.`,
        })
      }

      onClose()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to perform action"
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const details = getActionDetails()
  if (!details) return <></>

  const Icon = details.icon

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            {details.title}
          </DialogTitle>
          <DialogDescription>{details.description}</DialogDescription>
        </DialogHeader>

        <div className="flex gap-3 pt-4">
          <Button variant="outline" className="flex-1 bg-transparent" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button className={`flex-1 ${details.buttonClass}`} onClick={handleConfirm} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Icon className="mr-2 h-4 w-4" />
                {details.buttonText}
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ConfirmActionModal
