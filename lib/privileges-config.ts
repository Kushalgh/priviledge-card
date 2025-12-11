import type { PrivilegeTemplate, CardType } from "./types"

// Default privilege configurations for each card type
// These can be modified as needed

export const privilegeTemplates: Record<CardType, PrivilegeTemplate> = {
  platinum: {
    cardType: "platinum",
    price: 50000,
    privileges: [
      {
        name: "Suite Room",
        description: "Suite Room Stay",
        totalQuantity: 1,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Junior Suite Room",
        description: "Junior Suite Room Stay",
        totalQuantity: 3,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Food & Beverages Discount",
        description: "25% Off on Food & Beverages",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 25,
        isComplimentary: false,
      },
      {
        name: "Spa Voucher",
        description: "Spa Treatment Voucher",
        totalQuantity: 10,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Steam, Sauna, Jacuzzi & Swimming Pool",
        description: "Access to Steam, Sauna, Jacuzzi & Swimming Pool",
        totalQuantity: 10,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Manicure & Pedicure",
        description: "Manicure & Pedicure Service",
        totalQuantity: 10,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Airport Pick-Up & Drop",
        description: "Free Airport Pick-Up & Drop Service",
        totalQuantity: 1,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Transportation Services Discount",
        description: "15% Off on Transportation Services",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 15,
        isComplimentary: false,
      },
      {
        name: "Banquet & Hall Discount",
        description: "15% Off on Banquet & Hall Reservations",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 15,
        isComplimentary: false,
      },
      {
        name: "Birthday Cake, Wine or Champagne",
        description: "Complimentary Birthday Cake, Wine or Champagne",
        totalQuantity: 1,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
    ],
  },
  gold: {
    cardType: "gold",
    price: 30000,
    privileges: [
      {
        name: "Junior Suite Room",
        description: "Junior Suite Room Stay",
        totalQuantity: 1,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Standard Room",
        description: "Standard Room Stay",
        totalQuantity: 2,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Food & Beverages Discount",
        description: "25% Off on Food & Beverages",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 25,
        isComplimentary: false,
      },
      {
        name: "Spa Voucher",
        description: "Spa Treatment Voucher",
        totalQuantity: 3,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Steam, Sauna, Jacuzzi & Swimming Pool",
        description: "Access to Steam, Sauna, Jacuzzi & Swimming Pool",
        totalQuantity: 3,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Airport Pick-Up & Drop",
        description: "Free Airport Pick-Up & Drop Service",
        totalQuantity: 1,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Banquet & Hall Discount",
        description: "10% Off on Banquet & Hall Reservations",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 10,
        isComplimentary: false,
      },
      {
        name: "Birthday Cake, Wine or Champagne",
        description: "Complimentary Birthday Cake, Wine or Champagne",
        totalQuantity: 1,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
    ],
  },
  silver: {
    cardType: "silver",
    price: 20000,
    privileges: [
      {
        name: "Standard Room",
        description: "Standard Room Stay",
        totalQuantity: 3,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Food & Beverages Discount",
        description: "20% Off on Food & Beverages",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 20,
        isComplimentary: false,
      },
      {
        name: "Spa Voucher",
        description: "Spa Treatment Voucher",
        totalQuantity: 2,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Steam, Sauna, Jacuzzi & Swimming Pool",
        description: "Access to Steam, Sauna, Jacuzzi & Swimming Pool",
        totalQuantity: 2,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Banquet & Hall Discount",
        description: "10% Off on Banquet & Hall Reservations",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 10,
        isComplimentary: false,
      },
      {
        name: "Birthday Cake & Wine",
        description: "Complimentary Birthday Cake & Wine",
        totalQuantity: 1,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
    ],
  },
  promoters: {
    cardType: "promoters",
    price: 10000,
    privileges: [
      {
        name: "Standard Room",
        description: "Standard Room Stay",
        totalQuantity: 2,
        isPercentageDiscount: false,
        isComplimentary: true,
      },
      {
        name: "Food & Beverages Discount",
        description: "25% Off on Food & Beverages",
        totalQuantity: 1,
        isPercentageDiscount: true,
        discountPercentage: 25,
        isComplimentary: false,
      },
    ],
  },
}

// Generate card number based on type and sequence
export const generateCardNumber = (cardType: CardType, sequence: number): string => {
  const paddedSequence = sequence.toString().padStart(6, "0")
  const prefix = cardType === "promoters" ? "ABH" : `ABH ${cardType.charAt(0).toUpperCase()}`
  return `${prefix} ${paddedSequence.slice(0, 3)} ${paddedSequence.slice(3)}`
}

// Generate random password
export const generateRandomPassword = (): string => {
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  const lowercase = "abcdefghijklmnopqrstuvwxyz"
  const numbers = "0123456789"
  const special = "!@#$%&*"

  let password = ""
  password += uppercase[Math.floor(Math.random() * uppercase.length)]
  password += lowercase[Math.floor(Math.random() * lowercase.length)]
  password += numbers[Math.floor(Math.random() * numbers.length)]
  password += special[Math.floor(Math.random() * special.length)]

  const allChars = uppercase + lowercase + numbers + special
  for (let i = 0; i < 4; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)]
  }

  // Shuffle the password
  return password
    .split("")
    .sort(() => Math.random() - 0.5)
    .join("")
}

// Calculate expiry date (1 year from activation)
export const calculateExpiryDate = (activationDate: Date): Date => {
  const expiry = new Date(activationDate)
  expiry.setFullYear(expiry.getFullYear() + 1)
  return expiry
}

// Get remaining days until expiry
export const getRemainingDays = (expiryDate: string): number => {
  const expiry = new Date(expiryDate)
  const now = new Date()
  const diffTime = expiry.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}

// Get card type display name
export const getCardTypeDisplayName = (cardType: CardType): string => {
  const displayNames: Record<CardType, string> = {
    platinum: "Platinum",
    gold: "Gold",
    silver: "Silver",
    promoters: "Promoters",
  }
  return displayNames[cardType]
}

// Get card type color class
export const getCardTypeColorClass = (cardType: CardType): string => {
  const colorClasses: Record<CardType, string> = {
    platinum: "bg-platinum text-foreground",
    gold: "bg-gold text-secondary-foreground",
    silver: "bg-silver text-foreground",
    promoters: "bg-promoters text-primary-foreground",
  }
  return colorClasses[cardType]
}
