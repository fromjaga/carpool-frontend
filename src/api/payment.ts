import type { Booking, PaymentStatus } from './types';

/** payments мөр байвал төлөгдсөн. */
export function paymentStatus(booking: Booking): PaymentStatus {
  return booking.payments.length > 0 ? 'paid' : 'unpaid';
}
