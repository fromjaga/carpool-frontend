import * as Linking from 'expo-linking';

import { env } from '@/config/env';
import { useAuthStore } from '@/store/auth';

import { mockApi } from './mock';
import { requireSupabase } from './supabase';
import {
  BOOKING_COLUMNS,
  TRIP_FIELDS,
  PROFILE_COLUMNS,
  ROUTE_COLUMNS,
  VEHICLE_COLUMNS,
  type Booking,
  type BookingTrip,
  type TripBookingRow,
  type BookingContact,
  type BookingStatus,
  type CreateDriverRouteInput,
  type CreateRatingInput,
  type TripStatus,
  type CreateVehicleInput,
  type DriverRoute,
  type MyProfile,
  type Payment,
  type PaymentMethod,
  type QpayCheck,
  type QpayInvoice,
  type UpdateProfileInput,
  type Profile,
  type RequestBookingInput,
  type RideMatch,
  type RideSearchInput,
  type Session,
  type UserRole,
  type Vehicle,
} from './types';

// Бүх дуудлага Supabase (PostgREST + RPC). .env дутуу бол mock.

/** Апп-ын навигацид: 'both' бол зорчигчоор эхэлнэ. */
const homeRole = (role: UserRole | undefined): UserRole =>
  role === 'driver' ? 'driver' : 'passenger';

async function toSession(
  accessToken: string,
  user: { id: string; email?: string },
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
      role: homeRole(profile?.role),
    },
  };
}

/** Нууц үг сэргээх и-мэйлийн холбоос апп-ын энэ дэлгэц рүү буцна. */
export const PASSWORD_RESET_PATH = 'reset-password';

// Нэвтрэлт: Supabase Auth, и-мэйл + нууц үг.
export const authApi = {
  signIn: async (email: string, password: string): Promise<Session> => {
    if (env.useMockApi) return mockApi.signIn(email, password, 'passenger');
    const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
    return toSession(data.session.access_token, data.user);
  },

  /** Бүртгүүлээд нэр, дүрийг профайлд хадгална. Баталгаажуулалт асаалттай бол null. */
  signUp: async (input: {
    fullName: string;
    email: string;
    password: string;
    role: UserRole;
  }): Promise<Session | null> => {
    if (env.useMockApi) {
      await mockApi.updateMyProfile({ fullName: input.fullName, role: input.role });
      return mockApi.signUp(input.email, input.password, input.role);
    }
    const supabase = requireSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: { data: { full_name: input.fullName } },
    });
    if (error) throw error;
    if (!data.session || !data.user) return null;
    await supabase.rpc('update_my_profile', {
      p_full_name: input.fullName,
      p_phone: null,
      p_role: input.role,
      p_avatar_url: null,
    });
    const session = await toSession(data.session.access_token, data.user);
    return { ...session, user: { ...session.user, role: homeRole(input.role) } };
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
    if (env.useMockApi) return mockApi.requestBooking(input.match, seats, input.paymentMethod);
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
      p_payment_method: input.paymentMethod,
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

  get: async (id: string): Promise<Booking | null> => {
    if (env.useMockApi) return mockApi.getBooking(id);
    const { data, error } = await requireSupabase()
      .from('bookings')
      .select(BOOKING_COLUMNS)
      .eq('id', id)
      .maybeSingle<Booking>();
    if (error) throw error;
    return data;
  },

  /**
   * Жолооч: миний аяллуудын захиалга (0006). Хүсэлтийг bookings хүснэгтээс уншихгүй,
   * аялал бүрт trip_bookings RPC дуудна; бэлэн төлбөрийн id-г payments-оос авна.
   */
  listIncoming: async (): Promise<Booking[]> => {
    if (env.useMockApi) return mockApi.listIncomingBookings();
    const sb = requireSupabase();
    const since = new Date(Date.now() - 30 * 86400_000).toISOString();
    const trips = await sb
      .from('trips')
      .select(TRIP_FIELDS)
      .eq('driver_id', currentUserId())
      .gte('depart_at', since)
      .order('depart_at', { ascending: false })
      .limit(30)
      .returns<BookingTrip[]>();
    if (trips.error) throw trips.error;
    const lists = await Promise.all(
      (trips.data ?? []).map(async (trip) => {
        const { data, error } = await sb.rpc('trip_bookings', { p_trip_id: trip.id });
        if (error) throw error;
        return ((data ?? []) as TripBookingRow[]).map((r) => tripBookingToBooking(r, trip));
      }),
    );
    const all = lists.flat();
    if (all.length > 0) {
      const { data: pays, error } = await sb
        .from('payments')
        .select('id, booking_id, amount, method, status, paid_at, created_at')
        .in(
          'booking_id',
          all.map((b) => b.id),
        )
        .returns<(Payment & { booking_id: string })[]>();
      if (error) throw error;
      for (const p of pays ?? []) all.find((b) => b.id === p.booking_id)?.payments.push(p);
    }
    return all.sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  /** Жолоочийн аялалд шинэ хүсэлт ирэхэд (trips.pending_requests) onChange дуудна. */
  subscribeIncoming: (onChange: () => void): (() => void) => {
    if (env.useMockApi) return () => {};
    const sb = requireSupabase();
    const channel = sb
      .channel(`driver-trips-${currentUserId()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trips', filter: `driver_id=eq.${currentUserId()}` },
        onChange,
      )
      .subscribe();
    return () => void sb.removeChannel(channel);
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
  /** Зорчигч төлбөр үүсгэнэ (захиалга accepted/picked_up/completed үед). Бэлэн → pending. */
  create: async (bookingId: string, method: PaymentMethod): Promise<Payment> => {
    if (env.useMockApi) return mockApi.createPayment(bookingId, method);
    const { data, error } = await requireSupabase().rpc('create_payment', {
      p_booking_id: bookingId,
      p_method: method,
    });
    if (error) throw error;
    return data as Payment;
  },

  /** Жолооч бэлэн мөнгө авснаа баталгаажуулна → paid. */
  confirmCash: async (paymentId: string): Promise<void> => {
    if (env.useMockApi) return mockApi.markPaid(paymentId);
    const { error } = await requireSupabase().rpc('confirm_cash_payment', {
      p_payment_id: paymentId,
    });
    if (error) throw error;
  },

  /** Жолооч бэлэн мөнгө аваагүй → failed; зорчигч дахин төлж болно. */
  markCashNotReceived: async (paymentId: string): Promise<void> => {
    if (env.useMockApi) return mockApi.markCashNotReceived(paymentId);
    const { error } = await requireSupabase().rpc('mark_cash_not_received', {
      p_payment_id: paymentId,
    });
    if (error) throw error;
  },

  /** QPay нэхэмжлэх; хүлээгдэж буй нэхэмжлэх байвал түүнийг буцаана. */
  createQpayInvoice: async (bookingId: string): Promise<QpayInvoice> => {
    if (env.useMockApi) return mockApi.createQpayInvoice(bookingId);
    const { data, error } = await requireSupabase().rpc('create_qpay_invoice', {
      p_booking_id: bookingId,
    });
    if (error) throw error;
    const row = (data as QpayInvoice[] | null)?.[0];
    if (!row) throw new Error('Нэхэмжлэх үүссэнгүй');
    return row;
  },

  checkQpayPayment: async (bookingId: string): Promise<QpayCheck | null> => {
    if (env.useMockApi) return mockApi.checkQpayPayment(bookingId);
    const { data, error } = await requireSupabase().rpc('check_qpay_payment', {
      p_booking_id: bookingId,
    });
    if (error) throw error;
    return (data as QpayCheck[] | null)?.[0] ?? null;
  },

  /** Зөвхөн бэкенд QPay mock горимд байх үед (хөгжүүлэлт) төлөлтийг дуурайна. */
  mockQpayPay: async (paymentId: string): Promise<void> => {
    if (env.useMockApi) return mockApi.markPaid(paymentId);
    const { error } = await requireSupabase().rpc('mock_qpay_pay', { p_payment_id: paymentId });
    if (error) throw error;
  },
};

export const profileApi = {
  me: async (): Promise<MyProfile> => {
    if (env.useMockApi) return mockApi.myProfile();
    const { data, error } = await requireSupabase().rpc('my_profile');
    if (error) throw error;
    return data as MyProfile;
  },

  /** undefined талбарыг null-оор илгээнэ → бэкенд өөрчлөхгүй. */
  update: async (input: UpdateProfileInput): Promise<MyProfile> => {
    if (env.useMockApi) return mockApi.updateMyProfile(input);
    const { data, error } = await requireSupabase().rpc('update_my_profile', {
      p_full_name: input.fullName ?? null,
      p_phone: input.phone ?? null,
      p_role: input.role ?? null,
      p_avatar_url: null,
      p_driver_license_no: input.driverLicenseNo ?? null,
    });
    if (error) throw error;
    return data as MyProfile;
  },
};

export const tripsApi = {
  /** Жолооч аяллын төлөвийг шууд шинэчилнэ (in_progress, completed, cancelled). */
  setStatus: async (tripId: string, status: TripStatus): Promise<void> => {
    if (env.useMockApi) return mockApi.setTripStatus(tripId, status);
    const { error } = await requireSupabase().from('trips').update({ status }).eq('id', tripId);
    if (error) throw error;
  },
};

export const ratingsApi = {
  create: async (input: CreateRatingInput): Promise<void> => {
    if (env.useMockApi) return mockApi.createRating(input);
    const { error } = await requireSupabase()
      .from('ratings')
      .insert({
        booking_id: input.bookingId,
        rater_id: currentUserId(),
        ratee_id: input.rateeId,
        stars: input.stars,
        comment: input.comment || null,
      });
    if (error) throw error;
  },

  hasRated: async (bookingId: string): Promise<boolean> => {
    if (env.useMockApi) return mockApi.hasRated(bookingId);
    const { count, error } = await requireSupabase()
      .from('ratings')
      .select('id', { count: 'exact', head: true })
      .eq('booking_id', bookingId)
      .eq('rater_id', currentUserId());
    if (error) throw error;
    return (count ?? 0) > 0;
  },
};

const point = (lat: number | null, lng: number | null) =>
  lat != null && lng != null ? { latitude: lat, longitude: lng } : null;

/** trip_bookings мөрийг апп-ын Booking болгоно (цэг, хаяг null байж болно). */
export function tripBookingToBooking(r: TripBookingRow, trip: BookingTrip): Booking {
  return {
    id: r.booking_id,
    passenger_id: r.passenger_id,
    status: r.status,
    seats: r.seats,
    price: r.price,
    pickup_address: r.pickup_address,
    dropoff_address: r.dropoff_address,
    created_at: r.created_at,
    payment_method: r.payment_method,
    payment_status: r.payment_status,
    trip,
    payments: [],
    passenger: { full_name: r.passenger_name, rating_avg: r.passenger_rating },
    expires_at: r.expires_at,
    extra_minutes: r.extra_minutes,
    pickup_point: point(r.pickup_lat, r.pickup_lng),
    dropoff_point: point(r.dropoff_lat, r.dropoff_lng),
  };
}
