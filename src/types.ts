/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = "client" | "cleaner" | "admin";

export interface User {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  profilePhoto: string;
  createdAt: string;
  password?: string;
}

export interface Cleaner {
  cleanerId: string;
  userId: string;
  bio: string;
  hourlyRate: number;
  rating: number;
  totalJobs: number;
  isAvailable: boolean;
  location: string; // Nairobi Neighbourhood (e.g., "Kilimani", "Westlands", "Karen")
  verificationStatus: "approved" | "pending" | "rejected";
}

export interface Service {
  serviceId: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  icon: string;
}

export interface Booking {
  bookingId: string;
  clientId: string;
  cleanerId: string | null;
  serviceId: string;
  scheduledAt: string;
  address: string;
  notes: string;
  status: "pending" | "assigned" | "en_route" | "cleaning" | "completed" | "cancelled";
  totalPrice: number;
  createdAt: string;
}

export interface Payment {
  paymentId: string;
  bookingId: string;
  amount: number;
  method: "mpesa" | "card" | "wallet";
  transactionRef: string;
  status: "pending" | "success" | "failed";
  paidAt: string;
}

export interface Review {
  reviewId: string;
  bookingId: string;
  reviewerId: string; // client uid
  revieweeId: string; // cleanerId
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Earning {
  earningId: string;
  cleanerId: string;
  bookingId: string;
  amount: number; // total booking price
  platformFee: number; // 10%
  netAmount: number; // 90%
  createdAt: string;
}

export interface Notification {
  notificationId: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
