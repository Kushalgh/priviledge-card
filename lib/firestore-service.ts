import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  setDoc,
  onSnapshot,
} from "firebase/firestore"
import { createUserWithEmailAndPassword, getAuth, signOut } from "firebase/auth"
import { initializeApp, getApps, deleteApp, type FirebaseApp } from "firebase/app"
import { firebaseDb, firebaseAuth, firebaseConfig } from "./firebase"
import type { Customer, CustomerFormData, ActivityLog, Notification, AppUser, CardType, PrivilegeItem } from "./types"
import {
  privilegeTemplates,
  generateCardNumber,
  generateRandomPassword,
  calculateExpiryDate,
} from "./privileges-config"

// Collections
const CUSTOMERS_COLLECTION = "customers"
const USERS_COLLECTION = "users"
const ACTIVITY_LOGS_COLLECTION = "activityLogs"
const NOTIFICATIONS_COLLECTION = "notifications"
const CARD_SEQUENCES_COLLECTION = "cardSequences"

// Get next card sequence number for a card type
const getNextCardSequence = async (cardType: CardType): Promise<number> => {
  const sequenceRef = doc(firebaseDb, CARD_SEQUENCES_COLLECTION, cardType)
  const sequenceDoc = await getDoc(sequenceRef)

  if (sequenceDoc.exists()) {
    const data = sequenceDoc.data()
    const currentSequence = typeof data.sequence === "number" ? data.sequence : 0
    await updateDoc(sequenceRef, { sequence: currentSequence + 1 })
    return currentSequence + 1
  } else {
    await setDoc(sequenceRef, { sequence: 1 })
    return 1
  }
}

const checkEmailExists = async (email: string): Promise<boolean> => {
  const usersQuery = query(collection(firebaseDb, USERS_COLLECTION), where("email", "==", email))
  const snapshot = await getDocs(usersQuery)
  return !snapshot.empty
}

// Create a new customer
export const createCustomer = async (
  formData: CustomerFormData,
  createdByUid: string,
  createdByName: string,
): Promise<{ customer: Customer; password: string }> => {
  const emailExists = await checkEmailExists(formData.email)
  if (emailExists) {
    throw new Error("A user with this email address already exists. Please use a different email.")
  }

  // Generate card number
  const sequence = await getNextCardSequence(formData.cardType)
  const cardNumber = generateCardNumber(formData.cardType, sequence)

  // Generate password
  const password = generateRandomPassword()

  // Create Firebase Auth user using a secondary app to avoid logging out the current user
  let userCredential
  let secondaryApp: FirebaseApp | undefined

  try {
    const appName = "secondaryApp"
    const existingApp = getApps().find((app) => app.name === appName)
    secondaryApp = existingApp || initializeApp(firebaseConfig, appName)
    const secondaryAuth = getAuth(secondaryApp)

    userCredential = await createUserWithEmailAndPassword(secondaryAuth, formData.email, password)
    
    // Sign out from secondary app to clean up session
    await signOut(secondaryAuth)
  } catch (error: unknown) {
    const firebaseError = error as { code?: string; message?: string }
    if (firebaseError.code === "auth/email-already-in-use") {
      throw new Error("This email is already registered. Please use a different email address.")
    } else if (firebaseError.code === "auth/invalid-email") {
      throw new Error("The email address is not valid. Please enter a valid email.")
    } else if (firebaseError.code === "auth/weak-password") {
      throw new Error("The password is too weak. Please try again.")
    }
    throw new Error(firebaseError.message || "Failed to create user account. Please try again.")
  } finally {
    // Clean up secondary app
    if (secondaryApp) {
      try {
        await deleteApp(secondaryApp)
      } catch (e) {
        console.error("Error deleting secondary app:", e)
      }
    }
  }

  const now = new Date().toISOString()
  const activationDate = new Date()
  const expiryDate = calculateExpiryDate(activationDate)

  // Create privileges from template
  const template = privilegeTemplates[formData.cardType]
  const privileges: PrivilegeItem[] = template.privileges.map((p, index) => ({
    ...p,
    id: `priv_${index}`,
    usedQuantity: 0,
  }))

  // Create customer document
  const customer: Omit<Customer, "id"> = {
    uid: userCredential.user.uid,
    fullName: formData.fullName,
    phoneNo: formData.phoneNo,
    email: formData.email,
    dobBS: formData.dobBS,
    dobAD: formData.dobAD,
    gender: formData.gender,
    address: formData.address,
    occupation: formData.occupation,
    cardType: formData.cardType,
    cardNumber,
    signature: formData.signature || "",
    agreementAccepted: formData.agreementAccepted,
    privileges,
    cardStatus: "active",
    activationDate: activationDate.toISOString(),
    expiryDate: expiryDate.toISOString(),
    createdAt: now,
    createdBy: createdByUid,
    updatedAt: now,
    updatedBy: createdByUid,
  }

  const customerRef = await addDoc(collection(firebaseDb, CUSTOMERS_COLLECTION), customer)

  // Create user document
  const appUser: AppUser = {
    uid: userCredential.user.uid,
    email: formData.email,
    role: "customer",
    displayName: formData.fullName,
    createdAt: now,
  }

  await setDoc(doc(firebaseDb, USERS_COLLECTION, userCredential.user.uid), appUser)

  // Log activity
  await logActivity({
    action: "customer_added",
    performedBy: createdByUid,
    performedByName: createdByName,
    performedByRole: "admin",
    targetCustomerId: customerRef.id,
    targetCustomerName: formData.fullName,
    details: `Created new ${formData.cardType} card customer with card number ${cardNumber}`,
  })

  // Create notification for customer
  await createNotification({
    userId: userCredential.user.uid,
    type: "account_activation",
    title: "Welcome to Asian Buddha Hotel!",
    message: `Your ${formData.cardType} privilege card has been activated. Card Number: ${cardNumber}`,
  })

  // Send welcome email
  try {
    await fetch("/api/send-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to: formData.email,
        subject: "Welcome to Asian Buddha Hotel Privilege Program",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #d97706;">Welcome to Asian Buddha Hotel!</h2>
            <p>Dear ${formData.fullName},</p>
            <p>Your privilege card has been successfully created. Here are your account details:</p>
            <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Card Number:</strong> ${cardNumber}</p>
              <p><strong>Email:</strong> ${formData.email}</p>
              <p><strong>Password:</strong> ${password}</p>
            </div>
            <p>Please login to your dashboard to view your card status and privileges.</p>
            <p>You can change your password after your first login.</p>
            <br/>
            <p>Best regards,</p>
            <p>Asian Buddha Hotel Team</p>
          </div>
        `,
      }),
    })
  } catch (error) {
    console.error("Failed to send welcome email:", error)
    // Don't throw error here, as customer creation was successful
  }

  return {
    customer: { ...customer, id: customerRef.id },
    password,
  }
}

// Get all customers
export const getAllCustomers = async (): Promise<Customer[]> => {
  const customersQuery = query(collection(firebaseDb, CUSTOMERS_COLLECTION), orderBy("createdAt", "desc"))
  const snapshot = await getDocs(customersQuery)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Customer)
}

// Get customer by ID
export const getCustomerById = async (customerId: string): Promise<Customer | null> => {
  const customerDoc = await getDoc(doc(firebaseDb, CUSTOMERS_COLLECTION, customerId))
  if (customerDoc.exists()) {
    return { id: customerDoc.id, ...customerDoc.data() } as Customer
  }
  return null
}

// Get customer by UID
export const getCustomerByUid = async (uid: string): Promise<Customer | null> => {
  const customersQuery = query(collection(firebaseDb, CUSTOMERS_COLLECTION), where("uid", "==", uid))
  const snapshot = await getDocs(customersQuery)
  if (!snapshot.empty) {
    const doc = snapshot.docs[0]
    return { id: doc.id, ...doc.data() } as Customer
  }
  return null
}

// Update customer
export const updateCustomer = async (
  customerId: string,
  updates: Partial<Customer>,
  updatedByUid: string,
  updatedByName: string,
): Promise<void> => {
  const customerRef = doc(firebaseDb, CUSTOMERS_COLLECTION, customerId)
  const customer = await getCustomerById(customerId)

  await updateDoc(customerRef, {
    ...updates,
    updatedAt: new Date().toISOString(),
    updatedBy: updatedByUid,
  })

  await logActivity({
    action: "customer_edited",
    performedBy: updatedByUid,
    performedByName: updatedByName,
    performedByRole: "admin",
    targetCustomerId: customerId,
    targetCustomerName: customer?.fullName || "Unknown",
    details: `Updated customer information`,
  })
}

// Use privilege
export const usePrivilege = async (
  customerId: string,
  privilegeId: string,
  quantity: number,
  usedByUid: string,
  usedByName: string,
): Promise<void> => {
  const customer = await getCustomerById(customerId)
  if (!customer) throw new Error("Customer not found")

  const privilegeIndex = customer.privileges.findIndex((p) => p.id === privilegeId)
  if (privilegeIndex === -1) throw new Error("Privilege not found")

  const privilege = customer.privileges[privilegeIndex]
  const remainingQuantity = privilege.totalQuantity - privilege.usedQuantity

  if (quantity > remainingQuantity) {
    throw new Error(`Only ${remainingQuantity} remaining for this privilege`)
  }

  const updatedPrivileges = [...customer.privileges]
  updatedPrivileges[privilegeIndex] = {
    ...privilege,
    usedQuantity: privilege.usedQuantity + quantity,
  }

  await updateDoc(doc(firebaseDb, CUSTOMERS_COLLECTION, customerId), {
    privileges: updatedPrivileges,
    updatedAt: new Date().toISOString(),
    updatedBy: usedByUid,
  })

  await logActivity({
    action: "privilege_used",
    performedBy: usedByUid,
    performedByName: usedByName,
    performedByRole: "admin",
    targetCustomerId: customerId,
    targetCustomerName: customer.fullName,
    details: `Used ${quantity}x ${privilege.name}`,
  })

  await createNotification({
    userId: customer.uid,
    type: "privilege_used",
    title: "Privilege Used",
    message: `${quantity}x ${privilege.name} has been used from your card.`,
  })
}

// Hold/Unhold card (Super Admin only)
export const updateCardStatus = async (
  customerId: string,
  status: "active" | "on-hold",
  performedByUid: string,
  performedByName: string,
): Promise<void> => {
  const customer = await getCustomerById(customerId)
  if (!customer) throw new Error("Customer not found")

  await updateDoc(doc(firebaseDb, CUSTOMERS_COLLECTION, customerId), {
    cardStatus: status,
    updatedAt: new Date().toISOString(),
    updatedBy: performedByUid,
  })

  await logActivity({
    action: status === "on-hold" ? "card_held" : "card_activated",
    performedBy: performedByUid,
    performedByName: performedByName,
    performedByRole: "super-admin",
    targetCustomerId: customerId,
    targetCustomerName: customer.fullName,
    details: status === "on-hold" ? "Card placed on hold" : "Card reactivated",
  })

  await createNotification({
    userId: customer.uid,
    type: status === "on-hold" ? "card_on_hold" : "card_reactivated",
    title: status === "on-hold" ? "Card On Hold" : "Card Reactivated",
    message:
      status === "on-hold"
        ? "Your privilege card has been placed on hold. Please contact the hotel for more information."
        : "Your privilege card has been reactivated. You can now use your privileges.",
  })
}

// Delete customer (Super Admin only)
export const deleteCustomer = async (
  customerId: string,
  performedByUid: string,
  performedByName: string,
): Promise<void> => {
  const customer = await getCustomerById(customerId)
  if (!customer) throw new Error("Customer not found")

  await deleteDoc(doc(firebaseDb, CUSTOMERS_COLLECTION, customerId))
  await deleteDoc(doc(firebaseDb, USERS_COLLECTION, customer.uid))

  await logActivity({
    action: "customer_deleted",
    performedBy: performedByUid,
    performedByName: performedByName,
    performedByRole: "super-admin",
    targetCustomerId: customerId,
    targetCustomerName: customer.fullName,
    details: `Deleted customer with card ${customer.cardNumber}`,
  })
}

// Activity logging
export const logActivity = async (activity: Omit<ActivityLog, "id" | "timestamp">): Promise<void> => {
  await addDoc(collection(firebaseDb, ACTIVITY_LOGS_COLLECTION), {
    ...activity,
    timestamp: new Date().toISOString(),
  })
}

// Get activity logs
export const getActivityLogs = async (limitCount = 100): Promise<ActivityLog[]> => {
  const logsQuery = query(
    collection(firebaseDb, ACTIVITY_LOGS_COLLECTION),
    orderBy("timestamp", "desc"),
    limit(limitCount),
  )
  const snapshot = await getDocs(logsQuery)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as ActivityLog)
}

// Get activity logs by date range
export const getActivityLogsByDateRange = async (startDate: Date, endDate: Date): Promise<ActivityLog[]> => {
  const logsQuery = query(
    collection(firebaseDb, ACTIVITY_LOGS_COLLECTION),
    where("timestamp", ">=", startDate.toISOString()),
    where("timestamp", "<=", endDate.toISOString()),
    orderBy("timestamp", "desc"),
  )
  const snapshot = await getDocs(logsQuery)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as ActivityLog)
}

// Create notification
export const createNotification = async (
  notification: Omit<Notification, "id" | "read" | "createdAt">,
): Promise<void> => {
  await addDoc(collection(firebaseDb, NOTIFICATIONS_COLLECTION), {
    ...notification,
    read: false,
    createdAt: new Date().toISOString(),
  })
}

// Get notifications for user
export const getNotifications = async (userId: string): Promise<Notification[]> => {
  const notificationsQuery = query(
    collection(firebaseDb, NOTIFICATIONS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
  )
  const snapshot = await getDocs(notificationsQuery)
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Notification)
}

// Subscribe to notifications
export const subscribeToNotifications = (
  userId: string,
  callback: (notifications: Notification[]) => void,
): (() => void) => {
  const notificationsQuery = query(
    collection(firebaseDb, NOTIFICATIONS_COLLECTION),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
  )

  return onSnapshot(notificationsQuery, (snapshot) => {
    const notifications = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Notification)
    callback(notifications)
  })
}

// Mark notification as read
export const markNotificationAsRead = async (notificationId: string): Promise<void> => {
  await updateDoc(doc(firebaseDb, NOTIFICATIONS_COLLECTION, notificationId), {
    read: true,
  })
}

// Get dashboard stats
export const getDashboardStats = async (): Promise<{
  totalCustomers: number
  activeCards: number
  onHoldCards: number
  expiredCards: number
  cardsByType: Record<CardType, number>
}> => {
  const customers = await getAllCustomers()
  const now = new Date()

  const stats = {
    totalCustomers: customers.length,
    activeCards: 0,
    onHoldCards: 0,
    expiredCards: 0,
    cardsByType: {
      platinum: 0,
      gold: 0,
      silver: 0,
      promoters: 0,
    } as Record<CardType, number>,
  }

  customers.forEach((customer) => {
    stats.cardsByType[customer.cardType]++

    if (customer.cardStatus === "on-hold") {
      stats.onHoldCards++
    } else if (new Date(customer.expiryDate) < now) {
      stats.expiredCards++
    } else {
      stats.activeCards++
    }
  })

  return stats
}
