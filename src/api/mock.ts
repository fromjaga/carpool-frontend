import type {
  Booking,
  BookingContact,
  CreateDriverRouteInput,
  CreateVehicleInput,
  DriverRoute,
  RideMatch,
  Session,
  UserRole,
  Vehicle,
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

const vehicles: Vehicle[] = [];
const routes: DriverRoute[] = [];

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

  async listVehicles(): Promise<Vehicle[]> {
    await delay();
    return [...vehicles];
  },

  async createVehicle(input: CreateVehicleInput): Promise<Vehicle> {
    await delay();
    const vehicle: Vehicle = { ...input, id: `v${Date.now()}`, is_active: true };
    vehicles.push(vehicle);
    return vehicle;
  },

  async listRoutes(): Promise<DriverRoute[]> {
    await delay();
    return [...routes];
  },

  async createRoute(input: CreateDriverRouteInput): Promise<DriverRoute> {
    await delay();
    const route: DriverRoute = {
      id: `r${Date.now()}`,
      title: input.title ?? null,
      vehicle_id: input.vehicleId,
      depart_time: `${input.departTime}:00`,
      price: input.price,
      seats: input.seats,
      weekdays: input.weekdays,
      is_active: true,
    };
    routes.unshift(route);
    return route;
  },

  async setRouteActive(id: string, isActive: boolean): Promise<void> {
    await delay(150);
    const route = routes.find((r) => r.id === id);
    if (route) route.is_active = isActive;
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
