// Бэкендтэй тохирох түр төрлүүд. Бэкенд суваг API-гаа тогтоомогц шинэчилнэ.

export type UserRole = 'passenger' | 'driver';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Place {
  name: string;
  coordinates: Coordinates;
}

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

/** Жолоочийн тогтмол маршрут (гэр ↔ ажил). */
export interface DriverRoute {
  id: string;
  driverId: string;
  origin: Place;
  destination: Place;
  /** "HH:mm" хэлбэрээр */
  departureTime: string;
  seatsAvailable: number;
  /** Нэг хүний үнэ, төгрөгөөр */
  pricePerSeat: number;
}

export type CreateDriverRouteInput = Omit<DriverRoute, 'id' | 'driverId'>;

/** Зорчигчийн хайлтад тохирсон жолооч. */
export interface RideMatch {
  routeId: string;
  driverName: string;
  carDescription: string;
  departureTime: string;
  seatsAvailable: number;
  pricePerSeat: number;
  /** Зорчигчоос маршрут хүртэлх зай, метрээр */
  pickupDistanceM: number;
}

export interface RideSearchInput {
  origin: Coordinates;
  destination: Place;
}

export type TripStatus = 'requested' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export interface Trip {
  id: string;
  routeId: string;
  status: TripStatus;
  origin: Place;
  destination: Place;
  departureTime: string;
  price: number;
}
