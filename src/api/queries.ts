import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authApi, bookingsApi, paymentsApi, ridesApi, routesApi, vehiclesApi } from './endpoints';
import type {
  Booking,
  BookingStatus,
  CreateDriverRouteInput,
  CreateVehicleInput,
  RequestBookingInput,
  RideSearchInput,
  UserRole,
} from './types';

export const queryKeys = {
  rides: (input: RideSearchInput | null) => ['rides', input] as const,
  bookings: ['bookings'] as const,
  incoming: ['bookings', 'incoming'] as const,
  contact: (bookingId: string) => ['booking-contact', bookingId] as const,
  vehicles: ['vehicles'] as const,
  routes: ['routes'] as const,
};

type Credentials = { email: string; password: string; role: UserRole };

export function useSignIn() {
  return useMutation({
    mutationFn: (v: Credentials) => authApi.signIn(v.email, v.password, v.role),
  });
}

export function useSignUp() {
  return useMutation({
    mutationFn: (v: Credentials) => authApi.signUp(v.email, v.password, v.role),
  });
}

export function useResetPassword() {
  return useMutation({ mutationFn: (email: string) => authApi.resetPassword(email) });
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

export function useIncomingBookings() {
  return useQuery({ queryKey: queryKeys.incoming, queryFn: bookingsApi.listIncoming });
}

export function useConfirmCash() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (booking: Booking) => paymentsApi.confirmCash(booking),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}

export function useCreateQpayInvoice() {
  return useMutation({
    mutationFn: (v: { bookingId: string; amount: number }) =>
      paymentsApi.createQpayInvoice(v.bookingId, v.amount),
  });
}

export function useCheckQpayInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invoiceId: string) => paymentsApi.checkQpayInvoice(invoiceId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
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

export function useMyVehicles() {
  return useQuery({ queryKey: queryKeys.vehicles, queryFn: vehiclesApi.listMine });
}

export function useCreateVehicle() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateVehicleInput) => vehiclesApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.vehicles }),
  });
}

export function useMyRoutes() {
  return useQuery({ queryKey: queryKeys.routes, queryFn: routesApi.listMine });
}

export function useCreateRoute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateDriverRouteInput) => routesApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.routes }),
  });
}

export function useSetRouteActive() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { id: string; isActive: boolean }) => routesApi.setActive(v.id, v.isActive),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.routes }),
  });
}
