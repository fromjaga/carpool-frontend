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
  pickup: Coordinates;
  dropoff: Coordinates;
  seats?: number;
  pickupAddress?: string;
  dropoffAddress?: string;
}

export type BookingStatus =
  'requested' | 'accepted' | 'rejected' | 'picked_up' | 'completed' | 'cancelled';

export type TripStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

/** Зорчигчийн сонгох төлбөрийн хэлбэр. */
export type PaymentMethod = 'qpay' | 'cash';

/** payments хүснэгт (тэмдэглэл). Мөр байвал төлөгдсөн гэж үзнэ. */
export interface Payment {
  id: string;
  amount: number;
  method: 'cash' | 'bank_transfer' | 'qpay' | 'other';
  created_at: string;
}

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
  trip: { id: string; depart_at: string; status: TripStatus; driver_id: string } | null;
  payments: Payment[];
}

const BOOKING_BASE =
  'id, passenger_id, status, seats, price, pickup_address, dropoff_address, created_at, payments(id, amount, method, created_at)';
export const BOOKING_COLUMNS = `${BOOKING_BASE}, trip:trips(id, depart_at, status, driver_id)`;
/** Жолоочид: зөвхөн өөрийн аяллын захиалгууд (inner join-оор шүүнэ). */
export const DRIVER_BOOKING_COLUMNS = `${BOOKING_BASE}, trip:trips!inner(id, depart_at, status, driver_id)`;

export type PaymentStatus = 'unpaid' | 'pending' | 'paid';

/** QPay нэхэмжлэх (одоогоор mock, бэкенд нэмнэ). */
export interface QpayInvoice {
  invoiceId: string;
  amount: number;
  /** QR-д хувиргах текст */
  qrText: string;
  /** Банкны апп нээх холбоосууд */
  deeplinks: { name: string; link: string }[];
}

export interface BookingContact {
  full_name: string | null;
  phone: string | null;
}
