import * as Linking from 'expo-linking';

import { env } from '@/config/env';
import { useAuthStore } from '@/store/auth';

import { mockApi } from './mock';
import { requireSupabase } from './supabase';
import {
  BOOKING_COLUMNS,
  DRIVER_BOOKING_COLUMNS,
  PROFILE_COLUMNS,
  ROUTE_COLUMNS,
  VEHICLE_COLUMNS,
  type Booking,
  type BookingContact,
  type BookingStatus,
  type CreateDriverRouteInput,
  type CreateVehicleInput,
  type DriverRoute,
  type Payment,
  type QpayInvoice,
  type Profile,
  type RequestBookingInput,
  type RideMatch,
  type RideSearchInput,
  type Session,
  type UserRole,
  type Vehicle,
} from './types';

// Бүх дуудлага Supabase (PostgREST + RPC). .env дутуу бол mock.

async function toSession(
  accessToken: string,
  user: { id: string; email?: string },
  role: UserRole,
): Promise<Session> {
  // profiles мөрийг бүртгүүлэхэд триггер автоматаар үүсгэнэ.
  const { data: profile } = await requireSupabase()
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', user.id)
    .maybeSingle<Profile>();
  return {
    accessToken,
    user: {
      id: user.id,
      email: user.email ?? '',
      name: profile?.full_name ?? undefined,
      // Нэвтрэх дэлгэц дээр сонгосон үүрэг; profiles.role-ийг дараа тохиргооноос солино.
      role,
    },
  };
}

/** Нууц үг сэргээх и-мэйлийн холбоос апп-ын энэ дэлгэц рүү буцна. */
export const PASSWORD_RESET_PATH = 'reset-password';

// Нэвтрэлт: Supabase Auth, и-мэйл + нууц үг.
export const authApi = {
  signIn: async (email: string, password: string, role: UserRole): Promise<Session> => {
    if (env.useMockApi) return mockApi.signIn(email, password, role);
    const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return toSession(data.session.access_token, data.user, role);
  },

  /** И-мэйл баталгаажуулалт асаалттай бол null буцаана (и-мэйлээ шалгах хэрэгтэй). */
  signUp: async (email: string, password: string, role: UserRole): Promise<Session | null> => {
    if (env.useMockApi) return mockApi.signUp(email, password, role);
    const { data, error } = await requireSupabase().auth.signUp({ email, password });
    if (error) throw error;
    if (!data.session || !data.user) return null;
    return toSession(data.session.access_token, data.user, role);
  },

  resetPassword: async (email: string): Promise<void> => {
    if (env.useMockApi) return mockApi.resetPassword(email);
    const { error } = await requireSupabase().auth.resetPasswordForEmail(email, {
      redirectTo: Linking.createURL(PASSWORD_RESET_PATH),
    });
    if (error) throw error;
  },

  /** Сэргээх холбоосын токеноор сесс үүсгээд шинэ нууц үг тавина. */
  updatePasswordFromLink: async (
    tokens: { accessToken: string; refreshToken: string },
    newPassword: string,
  ): Promise<void> => {
    if (env.useMockApi) return;
    const supabase = requireSupabase();
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: tokens.accessToken,
      refresh_token: tokens.refreshToken,
    });
    if (sessionError) throw sessionError;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    await supabase.auth.signOut();
  },

  signOut: async (): Promise<void> => {
    if (env.useMockApi) return;
    await requireSupabase().auth.signOut();
  },
};

export const ridesApi = {
  search: async (input: RideSearchInput): Promise<RideMatch[]> => {
    if (env.useMockApi) return mockApi.searchTrips();
    const { data, error } = await requireSupabase().rpc('search_trips', {
      p_pickup_lat: input.pickup.latitude,
      p_pickup_lng: input.pickup.longitude,
      p_dropoff_lat: input.dropoff.coordinates.latitude,
      p_dropoff_lng: input.dropoff.coordinates.longitude,
      p_time: input.time ?? new Date().toISOString(),
      p_seats: input.seats ?? 1,
    });
    if (error) throw error;
    return (data ?? []) as RideMatch[];
  },
};

export const bookingsApi = {
  request: async (input: RequestBookingInput): Promise<Booking> => {
    const seats = input.seats ?? 1;
    if (env.useMockApi) return mockApi.requestBooking(input.match, seats);
    const { data, error } = await requireSupabase().rpc('request_booking', {
      p_route_id: input.match.route_id,
      p_trip_date: input.match.trip_date,
      p_pickup_lat: input.pickup.latitude,
      p_pickup_lng: input.pickup.longitude,
      p_dropoff_lat: input.dropoff.latitude,
      p_dropoff_lng: input.dropoff.longitude,
      p_seats: seats,
      p_pickup_address: input.pickupAddress ?? null,
      p_dropoff_address: input.dropoffAddress ?? null,
    });
    if (error) throw error;
    return data as Booking;
  },

  /** Зорчигчийн хувьд миний захиалгууд. */
  listMine: async (): Promise<Booking[]> => {
    if (env.useMockApi) return mockApi.listBookings();
    const { data, error } = await requireSupabase()
      .from('bookings')
      .select(BOOKING_COLUMNS)
      .eq('passenger_id', currentUserId())
      .order('created_at', { ascending: false })
      .returns<Booking[]>();
    if (error) throw error;
    return data ?? [];
  },

  /** Жолоочийн хувьд миний аялалд ирсэн захиалгууд. */
  listIncoming: async (): Promise<Booking[]> => {
    if (env.useMockApi) return mockApi.listIncomingBookings();
    const { data, error } = await requireSupabase()
      .from('bookings')
      .select(DRIVER_BOOKING_COLUMNS)
      .eq('trip.driver_id', currentUserId())
      .order('created_at', { ascending: false })
      .returns<Booking[]>();
    if (error) throw error;
    return data ?? [];
  },

  setStatus: async (bookingId: string, status: BookingStatus): Promise<void> => {
    if (env.useMockApi) return mockApi.setBookingStatus(bookingId, status);
    const { error } = await requireSupabase().rpc('set_booking_status', {
      p_booking_id: bookingId,
      p_status: status,
    });
    if (error) throw error;
  },

  /** Зөвшөөрөгдсөн захиалгын нөгөө талын нэр, утас. */
  contact: async (bookingId: string): Promise<BookingContact | null> => {
    if (env.useMockApi) return mockApi.bookingContact();
    const { data, error } = await requireSupabase().rpc('booking_contact', {
      p_booking_id: bookingId,
    });
    if (error) throw error;
    const rows = (data ?? []) as BookingContact[];
    return rows[0] ?? null;
  },
};

function currentUserId(): string {
  const id = useAuthStore.getState().session?.user.id;
  if (!id) throw new Error('Нэвтрээгүй байна');
  return id;
}

/** PostGIS geography-д WKT хэлбэрээр (уртраг өргөрөг дарааллаар). */
export function toLineStringWkt(path: CreateDriverRouteInput['path']): string {
  const points = path.map((p) => `${p.longitude} ${p.latitude}`).join(', ');
  return `SRID=4326;LINESTRING(${points})`;
}

export const vehiclesApi = {
  listMine: async (): Promise<Vehicle[]> => {
    if (env.useMockApi) return mockApi.listVehicles();
    const { data, error } = await requireSupabase()
      .from('vehicles')
      .select(VEHICLE_COLUMNS)
      .eq('owner_id', currentUserId())
      .order('created_at', { ascending: true })
      .returns<Vehicle[]>();
    if (error) throw error;
    return data ?? [];
  },

  create: async (input: CreateVehicleInput): Promise<Vehicle> => {
    if (env.useMockApi) return mockApi.createVehicle(input);
    const { data, error } = await requireSupabase()
      .from('vehicles')
      .insert({ ...input, owner_id: currentUserId() })
      .select(VEHICLE_COLUMNS)
      .single<Vehicle>();
    if (error) throw error;
    return data;
  },
};

export const routesApi = {
  listMine: async (): Promise<DriverRoute[]> => {
    if (env.useMockApi) return mockApi.listRoutes();
    const { data, error } = await requireSupabase()
      .from('routes')
      .select(ROUTE_COLUMNS)
      .eq('driver_id', currentUserId())
      .order('created_at', { ascending: false })
      .returns<DriverRoute[]>();
    if (error) throw error;
    return data ?? [];
  },

  create: async (input: CreateDriverRouteInput): Promise<DriverRoute> => {
    if (input.path.length < 2) throw new Error('Маршрутад дор хаяж 2 цэг хэрэгтэй');
    if (env.useMockApi) return mockApi.createRoute(input);
    const { data, error } = await requireSupabase()
      .from('routes')
      .insert({
        driver_id: currentUserId(),
        vehicle_id: input.vehicleId,
        title: input.title ?? null,
        path: toLineStringWkt(input.path),
        depart_time: input.departTime,
        price: input.price,
        seats: input.seats,
        weekdays: input.weekdays,
      })
      .select(ROUTE_COLUMNS)
      .single<DriverRoute>();
    if (error) throw error;
    return data;
  },

  setActive: async (id: string, isActive: boolean): Promise<void> => {
    if (env.useMockApi) return mockApi.setRouteActive(id, isActive);
    const { error } = await requireSupabase()
      .from('routes')
      .update({ is_active: isActive })
      .eq('id', id);
    if (error) throw error;
  },
};

export const paymentsApi = {
  /** Жолооч бэлэн мөнгө авснаа баталгаажуулна → payments хүснэгтэд тэмдэглэнэ. */
  confirmCash: async (booking: Booking): Promise<void> => {
    if (env.useMockApi) return mockApi.recordPayment(booking.id, 'cash');
    const me = currentUserId();
    const { error } = await requireSupabase()
      .from('payments')
      .insert({
        booking_id: booking.id,
        payer_id: booking.passenger_id,
        payee_id: me,
        amount: booking.price,
        method: 'cash' satisfies Payment['method'],
        recorded_by: me,
      });
    if (error) throw error;
  },

  // TODO(backend): QPay нэхэмжлэх үүсгэх, төлөлт шалгах RPC/Edge Function нэмэгдмэгц солино.
  // Одоогоор бодит холболттой үед ч mock.
  createQpayInvoice: (bookingId: string, amount: number): Promise<QpayInvoice> =>
    mockApi.createQpayInvoice(bookingId, amount),

  checkQpayInvoice: (invoiceId: string): Promise<'pending' | 'paid'> =>
    mockApi.checkQpayInvoice(invoiceId),
};
