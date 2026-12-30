import type { BookingSummary } from "../../lib/booking/api";

export const bookingStatusLabel: Record<BookingSummary["bookingStatus"], string> = {
  DRAFT: "Not submitted",
  QUOTE_REQUESTED: "Request received — quote to follow",
  QUOTE_SENT: "Quote sent — awaiting your acceptance",
  PENDING_PAYMENT: "Awaiting payment",
  PAYMENT_FAILED: "Payment failed",
  AWAITING_ADMIN_SCHEDULING: "Received — awaiting scheduling",
  SCHEDULED: "Scheduled",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export const paymentStatusLabel: Record<BookingSummary["paymentStatus"], string> = {
  CREATED: "Not started",
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
};
