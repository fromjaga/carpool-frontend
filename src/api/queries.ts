import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { reverseGeocode, searchPlaces } from './geocode';

import {
  authApi,
  bookingsApi,
  paymentsApi,
  profileApi,
  ratingsApi,
  ridesApi,
  tripsApi,
  routesApi,
  vehiclesApi,
} from './endpoints';
import type {
  BookingStatus,
  Coordinates,
  CreateRatingInput,
  TripStatus,
  PaymentMethod,
  UpdateProfileInput,
  CreateDriverRouteInput,
  CreateVehicleInput,
  RequestBookingInput,
  RideSearchInput,
} from './types';

export const queryKeys = {
  rides: (input: RideSearchInput | null) => ['rides', input] as const,
  bookings: ['bookings'] as const,
  incoming: ['bookings', 'incoming'] as const,
  contact: (bookingId: string) => ['booking-contact', bookingId] as const,
  vehicles: ['vehicles'] as const,
  routes: ['routes'] as const,
};

export function useSignIn() {
  return useMutation({
    mutationFn: (v: { email: string; password: string }) => authApi.signIn(v.email, v.password),
  });
}

export function useSignUp() {
  return useMutation({ mutationFn: authApi.signUp });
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

/**
 * Жолоочийн шинэ хүсэлтийг сонсоно: trips.pending_requests Realtime → дахин уншина.
 * Realtime тасарвал pollMs тутам шалгана.
 */
export function useLiveIncomingBookings(pollMs = 15000) {
  const query = useIncomingBookings();
  const { refetch } = query;
  useEffect(() => {
    const unsubscribe = bookingsApi.subscribeIncoming(() => void refetch());
    const id = setInterval(() => void refetch(), pollMs);
    return () => {
      unsubscribe();
      clearInterval(id);
    };
  }, [refetch, pollMs]);
  return query;
}

function useInvalidateBookings() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings }),
      queryClient.invalidateQueries({ queryKey: ['booking'] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.incoming }),
    ]);
}

export function useCreatePayment() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (v: { bookingId: string; method: PaymentMethod }) =>
      paymentsApi.create(v.bookingId, v.method),
    onSuccess: invalidate,
  });
}

export function useConfirmCash() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (paymentId: string) => paymentsApi.confirmCash(paymentId),
    onSuccess: invalidate,
  });
}

export function useMarkCashNotReceived() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (paymentId: string) => paymentsApi.markCashNotReceived(paymentId),
    onSuccess: invalidate,
  });
}

export function useCreateQpayInvoice() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (bookingId: string) => paymentsApi.createQpayInvoice(bookingId),
    onSuccess: invalidate,
  });
}

/** QPay төлөгдсөн эсэхийг 5 секунд тутам шалгана (callback хараахан байхгүй). */
export function useQpayStatus(bookingId: string, enabled: boolean) {
  const invalidate = useInvalidateBookings();
  return useQuery({
    queryKey: ['qpay-status', bookingId],
    queryFn: async () => {
      const result = await paymentsApi.checkQpayPayment(bookingId);
      if (result?.status === 'paid') void invalidate();
      return result;
    },
    enabled,
    refetchInterval: (query) => (query.state.data?.status === 'paid' ? false : 5000),
  });
}

export function useMockQpayPay() {
  const invalidate = useInvalidateBookings();
  return useMutation({
    mutationFn: (paymentId: string) => paymentsApi.mockQpayPay(paymentId),
    onSuccess: invalidate,
  });
}

export function useMyProfile() {
  return useQuery({ queryKey: ['my-profile'], queryFn: profileApi.me });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => profileApi.update(input),
    onSuccess: (data) => queryClient.setQueryData(['my-profile'], data),
  });
}

export function useSetBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { bookingId: string; status: BookingStatus }) =>
      bookingsApi.setStatus(v.bookingId, v.status),
    onSuccess: (_d, v) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.bookings });
      void queryClient.invalidateQueries({ queryKey: ['booking', v.bookingId] });
    },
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

/** Нэг захиалга; хүлээх, явж буй үед байнга шинэчилнэ. */
export function useBooking(id: string, refetchMs?: number) {
  return useQuery({
    queryKey: ['booking', id],
    queryFn: () => bookingsApi.get(id),
    refetchInterval: refetchMs ?? false,
  });
}

export function useSetTripStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { tripId: string; status: TripStatus }) =>
      tripsApi.setStatus(v.tripId, v.status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.bookings }),
  });
}

export function useHasRated(bookingId: string, enabled: boolean) {
  return useQuery({
    queryKey: ['rated', bookingId],
    queryFn: () => ratingsApi.hasRated(bookingId),
    enabled,
  });
}

export function useCreateRating() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRatingInput) => ratingsApi.create(input),
    onSuccess: (_d, v) => queryClient.setQueryData(['rated', v.bookingId], true),
  });
}

// ----- Хаяг (OpenStreetMap Nominatim) -----
const round = (n: number) => Math.round(n * 1e4) / 1e4;

/** Цэгийн хаягийн нэр (~10 м нарийвчлалаар кэшлэнэ). */
export function useReverseGeocode(coords: Coordinates | null | undefined) {
  const key = coords ? [round(coords.latitude), round(coords.longitude)] : null;
  return useQuery({
    queryKey: ['reverse', key],
    queryFn: () => reverseGeocode(coords!),
    enabled: Boolean(coords),
    staleTime: Infinity,
    retry: false,
  });
}

/** Хаягаар хайх (debounce-ыг дуудагч хийнэ). */
export function usePlaceSearch(query: string, near?: Coordinates) {
  const q = query.trim();
  return useQuery({
    queryKey: ['place-search', q],
    queryFn: () => searchPlaces(q, near),
    enabled: q.length >= 3,
    staleTime: 5 * 60_000,
    retry: false,
  });
}
