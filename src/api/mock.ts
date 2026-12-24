import type {
  Booking,
  BookingContact,
  CreateDriverRouteInput,
  CreateVehicleInput,
  DriverRoute,
  MyProfile,
  Payment,
  PaymentMethod,
  QpayCheck,
  QpayInvoice,
  UpdateProfileInput,
  RideMatch,
  Session,
  CreateRatingInput,
  TripStatus,
  UserRole,
  Vehicle,
} from './types';

// Supabase тохиргоо байхгүй үед ашиглах хуурамч өгөгдөл.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const inMinutes = (m: number) => new Date(Date.now() + m * 60_000).toISOString();
const today = () => new Date().toISOString().slice(0, 10);

/** Бэкендийн app_config.request_timeout_minutes (0006). */
export const REQUEST_TIMEOUT_MIN = 10;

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
    payment_method: 'qpay',
    payment_status: 'unpaid',
    trip: {
      id: 't1',
      route_id: 'r1',
      depart_at: inMinutes(30),
      status: 'scheduled',
      driver_id: 'd1',
      driver: { full_name: 'Бат', rating_avg: 4.8 },
      vehicle: { make: 'Toyota', model: 'Prius', color: 'саарал', plate_number: '1234УБА' },
    },
    payments: [],
    passenger: { full_name: 'Та', rating_avg: null },
  },
  {
    id: 'b2',
    status: 'requested',
    seats: 2,
    price: 6000,
    pickup_address: 'Зайсан',
    dropoff_address: 'Их дэлгүүр',
    created_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + REQUEST_TIMEOUT_MIN * 60_000).toISOString(),
    extra_minutes: 4,
    pickup_point: { latitude: 47.887, longitude: 106.915 },
    dropoff_point: { latitude: 47.918, longitude: 106.917 },
    passenger_id: 'p2',
    payment_method: 'cash',
    payment_status: 'unpaid',
    trip: {
      id: 't2',
      route_id: 'r9',
      depart_at: inMinutes(45),
      status: 'scheduled',
      driver_id: 'u1',
      driver: { full_name: 'Та', rating_avg: null },
      vehicle: null,
    },
    payments: [],
    passenger: { full_name: 'Сараа', rating_avg: 4.9 },
  },
];

const vehicles: Vehicle[] = [];
const ratedBookings = new Set<string>();

const profile: MyProfile = {
  id: 'u1',
  full_name: null,
  avatar_url: null,
  role: 'passenger',
  rating_avg: null,
  rating_count: 0,
  phone: null,
  email: 'test@example.com',
};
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
        extra_minutes: 3,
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
        extra_minutes: 7,
      },
    ];
  },

  async requestBooking(
    match: RideMatch,
    seats: number,
    paymentMethod: PaymentMethod,
  ): Promise<Booking> {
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
      payment_method: paymentMethod,
      payment_status: 'unpaid',
      trip: {
        id: match.trip_id ?? 't-new',
        route_id: match.route_id,
        depart_at: match.depart_at,
        status: 'scheduled',
        driver_id: match.driver_id,
        driver: { full_name: match.driver_name, rating_avg: match.driver_rating },
        vehicle: null,
      },
      payments: [],
      passenger: { full_name: 'Та', rating_avg: null },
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

  async getBooking(id: string): Promise<Booking | null> {
    await delay(150);
    expireStale();
    const b = bookings.find((x) => x.id === id);
    // Mock: жолооч 5 секундын дараа зөвшөөрнө.
    if (b && b.status === 'requested' && b.passenger_id === 'u1') {
      if (Date.now() - new Date(b.created_at).getTime() > 5000) b.status = 'accepted';
    }
    return b ? { ...b } : null;
  },

  async setTripStatus(tripId: string, status: TripStatus): Promise<void> {
    await delay(150);
    bookings.forEach((b) => {
      if (b.trip?.id === tripId) b.trip.status = status;
    });
  },

  async createRating(input: CreateRatingInput): Promise<void> {
    await delay();
    ratedBookings.add(input.bookingId);
  },

  async hasRated(bookingId: string): Promise<boolean> {
    await delay(100);
    return ratedBookings.has(bookingId);
  },

  /** trip_bookings-ийг дуурайна: хугацаа дууссаныг expired болгож, цэг/хаягийг accepted үед л өгнө. */
  async listIncomingBookings(): Promise<Booking[]> {
    await delay();
    expireStale();
    return bookings
      .filter((b) => b.trip?.driver_id === 'u1')
      .map((b) => {
        const show = b.status === 'accepted' || b.status === 'picked_up';
        return {
          ...b,
          expires_at: b.status === 'requested' ? b.expires_at : null,
          pickup_address: show ? b.pickup_address : null,
          dropoff_address: show ? b.dropoff_address : null,
          pickup_point: show ? b.pickup_point : null,
          dropoff_point: show ? b.dropoff_point : null,
        };
      });
  },

  async setBookingStatus(bookingId: string, status: Booking['status']): Promise<void> {
    await delay(150);
    expireStale();
    const b = bookings.find((x) => x.id === bookingId);
    if (!b) return;
    if (status === 'accepted' && b.status === 'expired') {
      throw new Error('Хүсэлтийн хугацаа дууссан');
    }
    b.status = status;
    // 0006: бэлэн захиалга accepted болоход pending бэлэн төлбөр автоматаар үүснэ.
    if (
      status === 'accepted' &&
      b.payment_method === 'cash' &&
      !b.payments.some((p) => p.status === 'pending' || p.status === 'paid')
    ) {
      b.payments.push(newPayment(b, 'cash'));
      b.payment_status = 'pending';
    }
  },

  async markCashNotReceived(paymentId: string): Promise<void> {
    await delay(150);
    for (const b of bookings) {
      const p = b.payments.find((x) => x.id === paymentId);
      if (p && p.status === 'pending') {
        p.status = 'failed';
        b.payment_status = 'unpaid';
      }
    }
  },

  async createPayment(bookingId: string, method: PaymentMethod): Promise<Payment> {
    await delay(150);
    const b = bookings.find((x) => x.id === bookingId);
    if (!b) throw new Error('Захиалга олдсонгүй');
    // Арга солиход өмнөх pending цуцлагдана.
    b.payments.forEach((p) => {
      if (p.status === 'pending') p.status = 'cancelled';
    });
    const payment = newPayment(b, method);
    b.payments.push(payment);
    b.payment_method = method;
    b.payment_status = 'pending';
    return payment;
  },

  async markPaid(paymentId: string): Promise<void> {
    await delay(150);
    for (const b of bookings) {
      const p = b.payments.find((x) => x.id === paymentId);
      if (p) {
        p.status = 'paid';
        p.paid_at = new Date().toISOString();
        b.payment_status = 'paid';
      }
    }
  },

  async createQpayInvoice(bookingId: string): Promise<QpayInvoice> {
    const b = bookings.find((x) => x.id === bookingId);
    const existing = b?.payments.find((p) => p.method === 'qpay' && p.status === 'pending');
    const payment = existing ?? (await mockApi.createPayment(bookingId, 'qpay'));
    return {
      payment_id: payment.id,
      invoice_id: `MOCK-${payment.id}`,
      qr_text: `MOCK_QPAY:${payment.id}:${payment.amount}`,
      amount: payment.amount,
      deeplinks: [],
      status: payment.status,
    };
  },

  async checkQpayPayment(bookingId: string): Promise<QpayCheck | null> {
    await delay(150);
    const b = bookings.find((x) => x.id === bookingId);
    const p = b?.payments.filter((x) => x.method === 'qpay').at(-1);
    return p ? { payment_id: p.id, status: p.status, paid_at: p.paid_at } : null;
  },

  async myProfile(): Promise<MyProfile> {
    await delay(150);
    return { ...profile };
  },

  async updateMyProfile(input: UpdateProfileInput): Promise<MyProfile> {
    await delay();
    if (input.fullName !== undefined) profile.full_name = input.fullName;
    if (input.phone !== undefined) profile.phone = input.phone;
    if (input.role !== undefined) profile.role = input.role;
    if (input.driverLicenseNo !== undefined) profile.driver_license_no = input.driverLicenseNo;
    return { ...profile };
  },

  async bookingContact(): Promise<BookingContact | null> {
    await delay();
    return { full_name: 'Бат', phone: '99001122', email: 'bat@example.com' };
  },
};

function newPayment(b: Booking, method: PaymentMethod): Payment {
  return {
    id: `pay${Date.now()}${Math.floor(Math.random() * 1000)}`,
    amount: b.price,
    method,
    status: 'pending',
    paid_at: null,
    created_at: new Date().toISOString(),
  };
}

/** pg_cron-ийг дуурайна: хариугүй хүсэлт хугацаа дуусахад expired. */
function expireStale() {
  const now = Date.now();
  for (const b of bookings) {
    const exp = b.expires_at
      ? new Date(b.expires_at).getTime()
      : new Date(b.created_at).getTime() + REQUEST_TIMEOUT_MIN * 60_000;
    if (b.status === 'requested' && exp <= now) b.status = 'expired';
  }
}
