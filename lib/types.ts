// User roles
export type UserRole = "super-admin" | "admin" | "customer"

// Card types
export type CardType = "platinum" | "gold" | "silver" | "promoters"

// Card status
export type CardStatus = "active" | "on-hold" | "expired"

// Gender options
export type Gender = "male" | "female" | "other"

// Address structure for Nepal
export interface Address {
  country: string
  province: string
  district: string
  municipality: string
  ward: string
  street: string
}

// Privilege item structure
export interface PrivilegeItem {
  id: string
  name: string
  description: string
  totalQuantity: number
  usedQuantity: number
  isPercentageDiscount: boolean
  discountPercentage?: number
  isComplimentary: boolean
}

// Customer data structure
export interface Customer {
  id: string
  uid: string // Firebase Auth UID
  fullName: string
  phoneNo: string
  email: string
  dobBS: string // Date of Birth in Bikram Sambat
  dobAD: string // Date of Birth in AD
  gender: Gender
  address: Address
  occupation: string
  cardType: CardType
  cardNumber: string
  signature: string // Base64 or URL
  agreementAccepted: boolean
  privileges: PrivilegeItem[]
  cardStatus: CardStatus
  activationDate: string
  expiryDate: string
  createdAt: string
  createdBy: string // Admin UID who created this customer
  updatedAt: string
  updatedBy: string
}

// Activity log structure
export interface ActivityLog {
  id: string
  action:
    | "customer_added"
    | "customer_edited"
    | "privilege_used"
    | "card_held"
    | "card_activated"
    | "customer_deleted"
    | "password_changed"
  performedBy: string // UID of the user who performed the action
  performedByName: string
  performedByRole: UserRole
  targetCustomerId?: string
  targetCustomerName?: string
  details: string
  timestamp: string
}

// Notification structure
export interface Notification {
  id: string
  userId: string
  type: "account_activation" | "account_expiry" | "privilege_used" | "card_on_hold" | "card_reactivated"
  title: string
  message: string
  read: boolean
  createdAt: string
}

// User structure for Firebase Auth
export interface AppUser {
  uid: string
  email: string
  role: UserRole
  displayName: string
  createdAt: string
}

// Form data for customer registration
export interface CustomerFormData {
  fullName: string
  phoneNo: string
  email: string
  dobBS: string
  dobAD: string
  gender: Gender
  address: Address
  occupation: string
  cardType: CardType
  signature?: string
  agreementAccepted: boolean
}

// Privilege templates for each card type
export interface PrivilegeTemplate {
  cardType: CardType
  price: number
  privileges: Omit<PrivilegeItem, "id" | "usedQuantity">[]
}
