import type { DriverRoute, RideMatch, Session, Trip, UserRole } from './types';

// Бэкенд бэлэн болтол ашиглах хуурамч өгөгдөл.
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

const UB_CENTER = { latitude: 47.9186, longitude: 106.9176 };

export const mockApi = {
  async requestOtp(_phone: string): Promise<void> {
    await delay();
  },

  async verifyOtp(phone: string, _code: string, role: UserRole): Promise<Session> {
    await delay();
    return { accessToken: 'mock-token', user: { id: 'u1', phone, role } };
  },

  async searchRides(): Promise<RideMatch[]> {
    await delay();
    return [
      {
        routeId: 'r1',
        driverName: 'Бат',
        carDescription: 'Toyota Prius, саарал',
        departureTime: '08:00',
        seatsAvailable: 3,
        pricePerSeat: 3000,
        pickupDistanceM: 350,
      },
      {
        routeId: 'r2',
        driverName: 'Сараа',
        carDescription: 'Hyundai Elantra, цагаан',
        departureTime: '08:15',
        seatsAvailable: 1,
        pricePerSeat: 2500,
        pickupDistanceM: 900,
      },
    ];
  },

  async createRoute(input: Omit<DriverRoute, 'id' | 'driverId'>): Promise<DriverRoute> {
    await delay();
    return { ...input, id: `r${Date.now()}`, driverId: 'u1' };
  },

  async listTrips(): Promise<Trip[]> {
    await delay();
    return [
      {
        id: 't1',
        routeId: 'r1',
        status: 'confirmed',
        origin: { name: '13-р хороолол', coordinates: UB_CENTER },
        destination: { name: 'Сүхбаатарын талбай', coordinates: UB_CENTER },
        departureTime: '08:00',
        price: 3000,
      },
    ];
  },
};
