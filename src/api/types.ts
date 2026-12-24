// Төрлүүд fromjaga/carpool-backend-ийн migration-д тааруулсан (2026-12-23).

export type UserRole = 'passenger' | 'driver' | 'both';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Place {
  name: string;
  coordinates: Coordinates;
}

/** profiles хүснэгт. phone багана бусдад харагдахгүй тул энд байхгүй. */
export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  rating_avg: number | null;
  rating_count: number;
}

/** profiles-ээс select * биш, эдгээр баганыг л нэрлэж авна. */
export const PROFILE_COLUMNS = 'id, full_name, avatar_url, role, rating_avg, rating_count';

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
}

export interface Session {
  accessToken: string;
  user: User;
}

/** vehicles хүснэгт. */
export interface Vehicle {
  id: string;
  make: string | null;
  model: string | null;
  color: string | null;
  plate_number: string;
  seats: number;
  is_active: boolean;
}

export const VEHICLE_COLUMNS = 'id, make, model, color, plate_number, seats, is_active';

export type CreateVehicleInput = Pick<
  Vehicle,
  'make' | 'model' | 'color' | 'plate_number' | 'seats'
>;

/** ISO гариг: 1=Даваа … 7=Ням */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Жолоочийн маршрут бүртгэх өгөгдөл → routes хүснэгт. */
export interface CreateDriverRouteInput {
  vehicleId: string;
  title?: string;
  /** Гэр → (завсрын цэгүүд) → ажил, дарааллаараа */
  path: Coordinates[];
  /** "HH:mm", Улаанбаатарын цаг */
  departTime: string;
  seats: number;
  /** Нэг суудлын үнэ, ₮ */
  price: number;
  weekdays: Weekday[];
}

/** routes хүснэгт (path-ийг уншихгүй — PostgREST WKB буцаадаг). */
export interface DriverRoute {
  id: string;
  title: string | null;
  vehicle_id: string;
  depart_time: string;
  price: number;
  seats: number;
  weekdays: Weekday[];
  is_active: boolean;
}

export const ROUTE_COLUMNS =
  'id, title, vehicle_id, depart_time, price, seats, weekdays, is_active';

/** search_trips RPC-ийн нэг мөр. */
export interface RideMatch {
  route_id: string;
  trip_id: string | null;
  trip_date: string;
  depart_at: string;
  driver_id: string;
  driver_name: string | null;
  driver_rating: number | null;
  vehicle_id: string;
  vehicle_label: string;
  price: number;
  seats_available: number;
  pickup_distance_m: number;
  dropoff_distance_m: number;
  /** 0006: жолоочийн маршрутаас нэмэгдэх минут ("+N мин"). */
  extra_minutes?: number | null;
}

export interface RideSearchInput {
  pickup: Coordinates;
  dropoff: Place;
  /** ISO цаг, өгөхгүй бол одоо */
  time?: string;
  seats?: number;
}

export interface RequestBookingInput {
  match: RideMatch;
  paymentMethod: PaymentMethod;
  pickup: Coordinates;
  dropoff: Coordinates;
  seats?: number;
  pickupAddress?: string;
  dropoffAddress?: string;
}

export type BookingStatus =
  'requested' | 'accepted' | 'rejected' | 'picked_up' | 'completed' | 'cancelled' | 'expired';

export type TripStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

/** Зорчигчийн сонгох төлбөрийн хэлбэр. */
export type PaymentMethod = 'qpay' | 'cash';

export type PaymentRowStatus = 'pending' | 'paid' | 'cancelled' | 'failed';

/** payments хүснэгт. Бичихдээ зөвхөн RPC. */
export interface Payment {
  id: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentRowStatus;
  paid_at: string | null;
  created_at: string;
}

/** bookings.payment_status computed field. */
export type PaymentStatus = 'unpaid' | 'pending' | 'paid';

/** bookings хүснэгтийн апп-д хэрэгтэй хэсэг + аялал, төлбөр. */
export interface Booking {
  id: string;
  passenger_id: string;
  status: BookingStatus;
  seats: number;
  price: number;
  pickup_address: string | null;
  dropoff_address: string | null;
  created_at: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  trip: BookingTrip | null;
  payments: Payment[];
  /** Жолоочид харагдах зорчигчийн нэр, үнэлгээ. */
  passenger: PersonSummary | null;
  /** trip_bookings (жолооч): хүсэлт хүчинтэй хугацаа, маршрутаас нэмэгдэх минут, цэгүүд. */
  expires_at?: string | null;
  extra_minutes?: number | null;
  pickup_point?: Coordinates | null;
  dropoff_point?: Coordinates | null;
}

/** trip_bookings RPC-ийн мөр (0006). Цэг, хаяг нь зөвхөн accepted/picked_up үед. */
export interface TripBookingRow {
  booking_id: string;
  passenger_id: string;
  passenger_name: string | null;
  passenger_rating: number | null;
  seats: number;
  price: number;
  status: BookingStatus;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  created_at: string;
  expires_at: string | null;
  extra_minutes: number | null;
  pickup_lat: number | null;
  pickup_lng: number | null;
  dropoff_lat: number | null;
  dropoff_lng: number | null;
  pickup_address: string | null;
  dropoff_address: string | null;
}

export interface PersonSummary {
  full_name: string | null;
  rating_avg: number | null;
}

export interface BookingTrip {
  id: string;
  route_id: string;
  depart_at: string;
  status: TripStatus;
  driver_id: string;
  driver: PersonSummary | null;
  vehicle: Pick<Vehicle, 'make' | 'model' | 'color' | 'plate_number'> | null;
}

const BOOKING_BASE =
  'id, passenger_id, status, seats, price, pickup_address, dropoff_address, created_at, payment_method, payment_status, payments(id, amount, method, status, paid_at, created_at), passenger:profiles!bookings_passenger_id_fkey(full_name, rating_avg)';
export const TRIP_FIELDS =
  'id, route_id, depart_at, status, driver_id, driver:profiles(full_name, rating_avg), vehicle:vehicles(make, model, color, plate_number)';
export const BOOKING_COLUMNS = `${BOOKING_BASE}, trip:trips(${TRIP_FIELDS})`;

export interface CreateRatingInput {
  bookingId: string;
  rateeId: string;
  stars: number;
  comment?: string;
}

/** create_qpay_invoice RPC-ийн мөр. */
export interface QpayInvoice {
  payment_id: string;
  invoice_id: string | null;
  qr_text: string | null;
  amount: number;
  deeplinks: { name: string; description: string; link: string }[] | null;
  status: PaymentRowStatus;
}

/** check_qpay_payment RPC-ийн мөр. */
export interface QpayCheck {
  payment_id: string;
  status: PaymentRowStatus;
  paid_at: string | null;
}

/** Бэкенд mock горимд байх үед qr_text энэ угтвартай. */
export const isMockQpay = (invoice: Pick<QpayInvoice, 'qr_text'>) =>
  invoice.qr_text?.startsWith('MOCK_QPAY') ?? false;

/** my_profile RPC: өөрийн бүрэн профайл (утас, и-мэйл орно). */
export interface MyProfile extends Profile {
  phone: string | null;
  email: string | null;
  driver_license_no?: string | null;
}

export interface UpdateProfileInput {
  fullName?: string;
  phone?: string;
  role?: UserRole;
  driverLicenseNo?: string;
}

export interface BookingContact {
  full_name: string | null;
  phone: string | null;
  email: string | null;
}
