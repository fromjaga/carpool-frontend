import type {
  Booking,
  BookingContact,
  CreateDriverRouteInput,
  DriverRoute,
  RideMatch,
  Session,
  UserRole,
} from './types';

// Supabase тохиргоо байхгүй үед ашиглах хуурамч өгөгдөл.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const inMinutes = (m: number) => new Date(Date.now() + m * 60_000).toISOString();
const today = () => new Date().toISOString().slice(0, 10);

const bookings: Booking[] = [
  {
    id: 'b1',
    status: 'accepted',
    seats: 1,
    price: 3000,
    pickup_address: '13-р хороолол',
    dropoff_address: 'Сүхбаатарын талбай',
    created_at: new Date().toISOString(),
    trip: { id: 't1', depart_at: inMinutes(30), status: 'scheduled' },
  },
];

export const mockApi = {
  async requestOtp(_phone: string): Promise<void> {
    await delay();
  },

  async verifyOtp(phone: string, _code: string, role: UserRole): Promise<Session> {
    await delay();
    return { accessToken: 'mock-token', user: { id: 'u1', phone, role } };
  },

  async searchTrips(): Promise<RideMatch[]> {
    await delay();
    const base = {
      trip_id: null,
      trip_date: today(),
      driver_rating: 4.8,
      dropoff_distance_m: 200,
    };
    return [
      {
        ...base,
        route_id: 'r1',
        depart_at: inMinutes(10),
        driver_id: 'd1',
        driver_name: 'Бат',
        vehicle_id: 'v1',
        vehicle_label: 'саарал Toyota Prius 1234УБА',
        price: 3000,
        seats_available: 3,
        pickup_distance_m: 350,
      },
      {
        ...base,
        route_id: 'r2',
        depart_at: inMinutes(20),
        driver_id: 'd2',
        driver_name: 'Сараа',
        vehicle_id: 'v2',
        vehicle_label: 'цагаан Hyundai Elantra 5678УНА',
        price: 2500,
        seats_available: 1,
        pickup_distance_m: 900,
      },
    ];
  },

  async requestBooking(match: RideMatch, seats: number): Promise<Booking> {
    await delay();
    const booking: Booking = {
      id: `b${Date.now()}`,
      status: 'requested',
      seats,
      price: match.price * seats,
      pickup_address: null,
      dropoff_address: null,
      created_at: new Date().toISOString(),
      trip: { id: match.trip_id ?? 't-new', depart_at: match.depart_at, status: 'scheduled' },
    };
    bookings.unshift(booking);
    return booking;
  },

  async createRoute(input: CreateDriverRouteInput): Promise<DriverRoute> {
    await delay();
    return { ...input, id: `r${Date.now()}`, driverId: 'u1' };
  },

  async listBookings(): Promise<Booking[]> {
    await delay();
    return [...bookings];
  },

  async bookingContact(): Promise<BookingContact | null> {
    await delay();
    return { full_name: 'Бат', phone: '99001122' };
  },
};
