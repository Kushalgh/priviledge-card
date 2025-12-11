import { z } from "zod"

export const addressSchema = z.object({
  country: z.string().min(1, "Country is required"),
  province: z.string().min(1, "Province is required"),
  district: z.string().min(1, "District is required"),
  municipality: z.string().min(1, "Municipality/VDC is required"),
  ward: z.string().min(1, "Ward is required"),
  street: z.string().min(1, "Street is required"),
})

export const customerFormSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  phoneNo: z.string().min(10, "Phone number must be at least 10 digits"),
  email: z.string().email("Invalid email address"),
  dobBS: z.string().min(1, "Date of Birth (BS) is required"),
  dobAD: z.string().min(1, "Date of Birth (AD) is required"),
  gender: z.enum(["male", "female", "other"], {
    required_error: "Please select a gender",
  }),
  address: addressSchema,
  occupation: z.string().min(1, "Occupation is required"),
  cardType: z.enum(["platinum", "gold", "silver", "promoters"], {
    required_error: "Please select a card type",
  }),
  signature: z.string().optional(), // Updated to make signature optional
  agreementAccepted: z.boolean().refine((val) => val === true, {
    message: "You must accept the terms and conditions",
  }),
})

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(/[!@#$%&*]/, "Password must contain at least one special character (!@#$%&*)"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export type CustomerFormValues = z.infer<typeof customerFormSchema>
export type ChangePasswordValues = z.infer<typeof changePasswordSchema>
