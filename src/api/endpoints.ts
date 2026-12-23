import { env } from '@/config/env';
import { useAuthStore } from '@/store/auth';

import { mockApi } from './mock';
import { requireSupabase } from './supabase';
import {
  BOOKING_COLUMNS,
  PROFILE_COLUMNS,
  ROUTE_COLUMNS,
  VEHICLE_COLUMNS,
  type Booking,
  type BookingContact,
  type BookingStatus,
  type CreateDriverRouteInput,
  type CreateVehicleInput,
  type DriverRoute,
  type Profile,
  type RequestBookingInput,
  type RideMatch,
  type RideSearchInput,
  type Session,
  type UserRole,
  type Vehicle,
} from './types';

// Бүх дуудлага Supabase (PostgREST + RPC). .env дутуу бол mock.

export const authApi = {
  requestOtp: async (phone: string): Promise<void> => {
    if (env.useMockApi) return mockApi.requestOtp(phone);
    const { error } = await requireSupabase().auth.signInWithOtp({ phone });
    if (error) throw error;
  },

  verifyOtp: async (phone: string, code: string, role: UserRole): Promise<Session> => {
    if (env.useMockApi) return mockApi.verifyOtp(phone, code, role);
    const supabase = requireSupabase();
    const { data, error } = await supabase.auth.verifyOtp({ phone, token: code, type: 'sms' });
    if (error) throw error;
    if (!data.session || !data.user) throw new Error('Сесс үүссэнгүй');

    // profiles мөрийг бүртгүүлэхэд триггер автоматаар үүсгэнэ.
    const { data: profile } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', data.user.id)
      .maybeSingle<Profile>();

    return {
      accessToken: data.session.access_token,
      user: {
        id: data.user.id,
        phone: data.user.phone ?? phone,
        name: profile?.full_name ?? undefined,
        // Нэвтрэх дэлгэц дээр сонгосон үүрэг; profiles.role-ийг дараа тохиргооноос солино.
        role,
      },
    };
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

  /** Миний захиалгууд (RLS зөвхөн өөрийнхийг харуулна). */
  listMine: async (): Promise<Booking[]> => {
    if (env.useMockApi) return mockApi.listBookings();
    const { data, error } = await requireSupabase()
      .from('bookings')
      .select(BOOKING_COLUMNS)
      .order('created_at', { ascending: false })
      .returns<Booking[]>();
    if (error) throw error;
    return data ?? [];
  },

  setStatus: async (bookingId: string, status: BookingStatus): Promise<void> => {
    if (env.useMockApi) return;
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
