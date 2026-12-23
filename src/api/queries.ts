import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authApi, bookingsApi, ridesApi, routesApi } from './endpoints';
import type {
  BookingStatus,
  CreateDriverRouteInput,
  RequestBookingInput,
  RideSearchInput,
  UserRole,
} from './types';

export const queryKeys = {
  rides: (input: RideSearchInput | null) => ['rides', input] as const,
  bookings: ['bookings'] as const,
  contact: (bookingId: string) => ['booking-contact', bookingId] as const,
};

export function useRequestOtp() {
  return useMutation({ mutationFn: (phone: string) => authApi.requestOtp(phone) });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: (v: { phone: string; code: string; role: UserRole }) =>
      authApi.verifyOtp(v.phone, v.code, v.role),
  });
}

export function useRideSearch(input: RideSearchInput | null) {
  return useQuery({
    queryKey: queryKeys.rides(input),
    queryFn: () => ridesApi.search(input!),
    enabled: input !== null,
  });
}

export function useRequestBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RequestBookingInput) => bookingsApi.request(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}

export function useMyBookings() {
  return useQuery({ queryKey: queryKeys.bookings, queryFn: bookingsApi.listMine });
}

export function useSetBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { bookingId: string; status: BookingStatus }) =>
      bookingsApi.setStatus(v.bookingId, v.status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}

export function useBookingContact(bookingId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.contact(bookingId),
    queryFn: () => bookingsApi.contact(bookingId),
    enabled,
  });
}

export function useCreateRoute() {
  return useMutation({
    mutationFn: (input: CreateDriverRouteInput) => routesApi.create(input),
  });
}
