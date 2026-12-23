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
  phone: string;
  name?: string;
  role: UserRole;
}

export interface Session {
  accessToken: string;
  user: User;
}

/** Жолоочийн маршрут бүртгэх формын өгөгдөл (backend-ийн routes хүснэгт рүү хараахан холбоогүй). */
export interface CreateDriverRouteInput {
  origin: Place;
  destination: Place;
  /** "HH:mm", Улаанбаатарын цаг */
  departureTime: string;
  seatsAvailable: number;
  /** Нэг суудлын үнэ, ₮ */
  pricePerSeat: number;
}

export interface DriverRoute extends CreateDriverRouteInput {
  id: string;
  driverId: string;
}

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

/** bookings хүснэгтийн апп-д хэрэгтэй хэсэг + холбогдох аялал. */
export interface Booking {
  id: string;
  status: BookingStatus;
  seats: number;
  price: number;
  pickup_address: string | null;
  dropoff_address: string | null;
  created_at: string;
  trip: { id: string; depart_at: string; status: TripStatus } | null;
}

export const BOOKING_COLUMNS =
  'id, status, seats, price, pickup_address, dropoff_address, created_at, trip:trips(id, depart_at, status)';

export interface BookingContact {
  full_name: string | null;
  phone: string | null;
}
