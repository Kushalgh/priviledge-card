"use client"
import type { JSX } from "react"
import type React from "react"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { createCustomer } from "@/lib/firestore-service"
import { customerFormSchema, type CustomerFormValues } from "@/lib/validation"
import { privilegeTemplates, getCardTypeDisplayName } from "@/lib/privileges-config"
import { bsToAd, adToBs, formatAdDate } from "@/lib/date-converter"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Loader2, User, MapPin, CreditCard, Check, Copy } from "lucide-react"
import type { CardType } from "@/lib/types"
import { nepalProvinces } from "@/lib/provinces"
import { useToast } from "@/hooks/use-toast"

export const AddCustomerForm = (): JSX.Element => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const [createdCredentials, setCreatedCredentials] = useState<{
    email: string
    password: string
    cardNumber: string
  } | null>(null)
  const { appUser, user } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNo: "",
      occupation: "",
      dobBS: "",
      dobAD: "",
      gender: undefined,
      address: {
        country: "Nepal",
        province: "",
        district: "",
        municipality: "",
        ward: "",
        street: "",
      },
      cardType: undefined,
      agreementAccepted: false,
    },
  })

  const selectedCardType = watch("cardType")
  const agreementAccepted = watch("agreementAccepted")
  const dobBS = watch("dobBS")
  const dobAD = watch("dobAD")

  useEffect(() => {
    if (dobBS && dobBS.length >= 10) {
      const adDate = bsToAd(dobBS)
      if (adDate) {
        const formattedAd = formatAdDate(adDate)
        const currentAd = watch("dobAD")
        if (currentAd !== formattedAd) {
          setValue("dobAD", formattedAd, { shouldValidate: true })
        }
      }
    }
  }, [dobBS, setValue, watch])

  useEffect(() => {
    if (dobAD && !dobBS) {
      const adDate = new Date(dobAD)
      if (!isNaN(adDate.getTime())) {
        const bsDate = adToBs(adDate)
        if (bsDate) {
          setValue("dobBS", bsDate, { shouldValidate: true })
        }
      }
    }
  }, [dobAD, dobBS, setValue])

  const onError = (formErrors: typeof errors) => {
    const errorMessages: string[] = []

    // Collect all error messages
    if (formErrors.fullName) errorMessages.push(formErrors.fullName.message || "Full name is required")
    if (formErrors.email) errorMessages.push(formErrors.email.message || "Valid email is required")
    if (formErrors.phoneNo) errorMessages.push(formErrors.phoneNo.message || "Phone number is required")
    if (formErrors.occupation) errorMessages.push(formErrors.occupation.message || "Occupation is required")
    if (formErrors.dobBS) errorMessages.push(formErrors.dobBS.message || "Date of Birth (BS) is required")
    if (formErrors.dobAD) errorMessages.push(formErrors.dobAD.message || "Date of Birth (AD) is required")
    if (formErrors.gender) errorMessages.push(formErrors.gender.message || "Gender is required")
    if (formErrors.address?.province) errorMessages.push(formErrors.address.province.message || "Province is required")
    if (formErrors.address?.district) errorMessages.push(formErrors.address.district.message || "District is required")
    if (formErrors.address?.municipality)
      errorMessages.push(formErrors.address.municipality.message || "Municipality is required")
    if (formErrors.address?.ward) errorMessages.push(formErrors.address.ward.message || "Ward is required")
    if (formErrors.address?.street) errorMessages.push(formErrors.address.street.message || "Street is required")
    if (formErrors.cardType) errorMessages.push(formErrors.cardType.message || "Card type is required")
    if (formErrors.agreementAccepted)
      errorMessages.push(formErrors.agreementAccepted.message || "You must accept the terms")

    toast({
      title: "Validation Error",
      description: errorMessages.length > 0 ? errorMessages[0] : "Please fill all required fields",
      variant: "destructive",
    })
  }

  const onSubmit = async (data: CustomerFormValues) => {
    if (!appUser || !user) {
      toast({
        title: "Error",
        description: "You must be logged in to add a customer",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const result = await createCustomer(
        data,
        user.uid,
        appUser.displayName || user.displayName || "Admin",
      )

      setCreatedCredentials({
        email: data.email,
        password: result.password,
        cardNumber: result.customer.cardNumber,
      })

      toast({
        title: "Customer Added Successfully!",
        description: `${data.fullName} has been registered with card number ${result.customer.cardNumber}. An email with login credentials has been sent.`,
      })

      setShowSuccessModal(true)
      reset()
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to create customer. Please try again."
      toast({
        title: "Error Creating Customer",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied",
      description: "Copied to clipboard",
    })
  }

  const handleModalClose = () => {
    setShowSuccessModal(false)
    router.push("/dashboard")
  }

  const handleBSDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9/]/g, "")

    // Auto-add slashes
    if (value.length === 4 && !value.includes("/")) {
      value = value + "/"
    } else if (value.length === 7 && value.split("/").length === 2) {
      value = value + "/"
    }

    setValue("dobBS", value)
  }

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit, onError)} className="space-y-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <User className="w-5 h-5 text-primary" />
              Personal Information
            </CardTitle>
            <CardDescription>Enter the customer&apos;s personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input id="fullName" {...register("fullName")} placeholder="Enter full name" />
                {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input id="email" type="email" {...register("email")} placeholder="email@example.com" />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phoneNo">Phone Number *</Label>
                <Input id="phoneNo" {...register("phoneNo")} placeholder="+977 98XXXXXXXX" />
                {errors.phoneNo && <p className="text-sm text-destructive">{errors.phoneNo.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="occupation">Occupation *</Label>
                <Input id="occupation" {...register("occupation")} placeholder="Enter occupation" />
                {errors.occupation && <p className="text-sm text-destructive">{errors.occupation.message}</p>}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="dobBS">Date of Birth (BS) *</Label>
                <Input id="dobBS" value={dobBS} onChange={handleBSDateChange} placeholder="2050/01/15" maxLength={10} />
                <p className="text-xs text-muted-foreground">Format: YYYY/MM/DD - AD will auto-fill</p>
                {errors.dobBS && <p className="text-sm text-destructive">{errors.dobBS.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dobAD">Date of Birth (AD) *</Label>
                <Input id="dobAD" type="date" {...register("dobAD")} />
                <p className="text-xs text-muted-foreground">BS will auto-fill when empty</p>
                {errors.dobAD && <p className="text-sm text-destructive">{errors.dobAD.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>Gender *</Label>
                <Select onValueChange={(value) => setValue("gender", value as "male" | "female" | "other")}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
                {errors.gender && <p className="text-sm text-destructive">{errors.gender.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Address */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <MapPin className="w-5 h-5 text-primary" />
              Address
            </CardTitle>
            <CardDescription>Enter the customer&apos;s address details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="country">Country *</Label>
                <Input id="country" {...register("address.country")} defaultValue="Nepal" />
                {errors.address?.country && (
                  <p className="text-sm text-destructive">{errors.address.country.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Province *</Label>
                <Select onValueChange={(value) => setValue("address.province", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent>
                    {nepalProvinces.map((province) => (
                      <SelectItem key={province} value={province}>
                        {province}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.address?.province && (
                  <p className="text-sm text-destructive">{errors.address.province.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="district">District *</Label>
                <Input id="district" {...register("address.district")} placeholder="Enter district" />
                {errors.address?.district && (
                  <p className="text-sm text-destructive">{errors.address.district.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="municipality">Municipality/VDC *</Label>
                <Input
                  id="municipality"
                  {...register("address.municipality")}
                  placeholder="Enter municipality or VDC"
                />
                {errors.address?.municipality && (
                  <p className="text-sm text-destructive">{errors.address.municipality.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ward">Ward *</Label>
                <Input id="ward" {...register("address.ward")} placeholder="Ward number" />
                {errors.address?.ward && <p className="text-sm text-destructive">{errors.address.ward.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="street">Street *</Label>
                <Input id="street" {...register("address.street")} placeholder="Street address" />
                {errors.address?.street && <p className="text-sm text-destructive">{errors.address.street.message}</p>}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card Type Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-foreground">
              <CreditCard className="w-5 h-5 text-primary" />
              Card Type
            </CardTitle>
            <CardDescription>Select the privilege card type</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {(["platinum", "gold", "silver", "promoters"] as CardType[]).map((type) => {
                const template = privilegeTemplates[type]
                const isSelected = selectedCardType === type

                return (
                  <div
                    key={type}
                    onClick={() => setValue("cardType", type)}
                    className={`cursor-pointer p-4 rounded-lg border-2 transition-all ${
                      isSelected ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-foreground capitalize">{getCardTypeDisplayName(type)}</span>
                      {isSelected && <Check className="w-5 h-5 text-primary" />}
                    </div>
                    <p className="text-sm text-muted-foreground">NPR {template.price.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground mt-1">{template.privileges.length} privileges</p>
                  </div>
                )
              })}
            </div>
            {errors.cardType && <p className="text-sm text-destructive">{errors.cardType.message}</p>}

            {/* Show selected card privileges */}
            {selectedCardType && (
              <div className="mt-4 p-4 bg-muted rounded-lg">
                <h4 className="font-medium text-foreground mb-2">
                  {getCardTypeDisplayName(selectedCardType)} Privileges:
                </h4>
                <ul className="space-y-1">
                  {privilegeTemplates[selectedCardType].privileges.map((priv, index) => (
                    <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                      <Check className="w-3 h-3 text-primary" />
                      {priv.description}
                      {!priv.isPercentageDiscount && priv.totalQuantity > 1 && ` (${priv.totalQuantity}x)`}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Agreement */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <Checkbox
                id="agreement"
                checked={agreementAccepted}
                onCheckedChange={(checked) => setValue("agreementAccepted", checked === true)}
              />
              <div className="space-y-1">
                <Label htmlFor="agreement" className="font-medium cursor-pointer">
                  I accept the Terms and Conditions *
                </Label>
                <p className="text-sm text-muted-foreground">
                  By checking this box, the customer agrees to the privacy policy and terms of service of Asian Buddha
                  Hotel privilege card program.
                </p>
              </div>
            </div>
            {errors.agreementAccepted && (
              <p className="text-sm text-destructive mt-2">{errors.agreementAccepted.message}</p>
            )}
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Customer...
              </>
            ) : (
              "Create Customer & Activate Card"
            )}
          </Button>
        </div>
      </form>

      {/* Success Modal - redirects to dashboard on close */}
      <Dialog open={showSuccessModal} onOpenChange={handleModalClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-foreground">Customer Created Successfully!</DialogTitle>
            <DialogDescription>
              The customer account has been created. Please share these credentials with the customer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Card Number</p>
                  <p className="font-mono font-medium text-foreground">{createdCredentials?.cardNumber}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => copyToClipboard(createdCredentials?.cardNumber || "")}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Email (Username)</p>
                  <p className="font-medium text-foreground">{createdCredentials?.email}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => copyToClipboard(createdCredentials?.email || "")}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">Temporary Password</p>
                  <p className="font-mono font-medium text-foreground">{createdCredentials?.password}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => copyToClipboard(createdCredentials?.password || "")}
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              An email with login credentials will be sent to the customer.
            </p>
            <Button className="w-full" onClick={handleModalClose}>
              Go to Dashboard
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default AddCustomerForm
