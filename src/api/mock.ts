import type {
  Booking,
  BookingContact,
  CreateDriverRouteInput,
  CreateVehicleInput,
  DriverRoute,
  Payment,
  QpayInvoice,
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
    passenger_id: 'u1',
    trip: { id: 't1', depart_at: inMinutes(30), status: 'scheduled', driver_id: 'd1' },
    payments: [],
  },
  {
    id: 'b2',
    status: 'requested',
    seats: 2,
    price: 6000,
    pickup_address: 'Зайсан',
    dropoff_address: 'Их дэлгүүр',
    created_at: new Date().toISOString(),
    passenger_id: 'p2',
    trip: { id: 't2', depart_at: inMinutes(45), status: 'scheduled', driver_id: 'u1' },
    payments: [],
  },
];

const vehicles: Vehicle[] = [];
const routes: DriverRoute[] = [];

export const mockApi = {
  async signIn(email: string, _password: string, role: UserRole): Promise<Session> {
    await delay();
    return { accessToken: 'mock-token', user: { id: 'u1', email, role } };
  },

  async signUp(email: string, password: string, role: UserRole): Promise<Session | null> {
    return mockApi.signIn(email, password, role);
  },

  async resetPassword(_email: string): Promise<void> {
    await delay();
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
      passenger_id: 'u1',
      trip: {
        id: match.trip_id ?? 't-new',
        depart_at: match.depart_at,
        status: 'scheduled',
        driver_id: match.driver_id,
      },
      payments: [],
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
    return bookings.filter((b) => b.passenger_id === 'u1');
  },

  async listIncomingBookings(): Promise<Booking[]> {
    await delay();
    return bookings.filter((b) => b.trip?.driver_id === 'u1');
  },

  async setBookingStatus(bookingId: string, status: Booking['status']): Promise<void> {
    await delay(150);
    const b = bookings.find((x) => x.id === bookingId);
    if (b) b.status = status;
  },

  async recordPayment(bookingId: string, method: Payment['method']): Promise<void> {
    await delay(150);
    const b = bookings.find((x) => x.id === bookingId);
    if (b)
      b.payments.push({
        id: `pay${Date.now()}`,
        amount: b.price,
        method,
        created_at: new Date().toISOString(),
      });
  },

  async createQpayInvoice(bookingId: string, amount: number): Promise<QpayInvoice> {
    await delay();
    return {
      invoiceId: `inv-${bookingId}`,
      amount,
      qrText: `MOCK-QPAY-${bookingId}-${amount}`,
      deeplinks: [],
    };
  },

  async checkQpayInvoice(invoiceId: string): Promise<'pending' | 'paid'> {
    await delay();
    // Mock: шалгахад төлөгдсөн гэж үзнэ.
    const bookingId = invoiceId.replace(/^inv-/, '');
    const b = bookings.find((x) => x.id === bookingId);
    if (b && !b.payments.length) await mockApi.recordPayment(bookingId, 'qpay');
    return 'paid';
  },

  async bookingContact(): Promise<BookingContact | null> {
    await delay();
    return { full_name: 'Бат', phone: '99001122' };
  },
};
