import { env } from '@/config/env';

import { apiRequest } from './client';
import { mockApi } from './mock';
import type {
  CreateDriverRouteInput,
  DriverRoute,
  RideMatch,
  RideSearchInput,
  Session,
  Trip,
  UserRole,
} from './types';

// Замуудын нэр түр зуурынх. Бэкенд суваг API-гаа баталмагц тааруулна.
export const authApi = {
  requestOtp: (phone: string) =>
    env.useMockApi
      ? mockApi.requestOtp(phone)
      : apiRequest<void>('/auth/otp', { method: 'POST', body: { phone } }),

  verifyOtp: (phone: string, code: string, role: UserRole) =>
    env.useMockApi
      ? mockApi.verifyOtp(phone, code, role)
      : apiRequest<Session>('/auth/verify', { method: 'POST', body: { phone, code, role } }),
};

export const ridesApi = {
  search: (input: RideSearchInput) =>
    env.useMockApi
      ? mockApi.searchRides()
      : apiRequest<RideMatch[]>('/rides/search', { method: 'POST', body: input }),
};

export const routesApi = {
  create: (input: CreateDriverRouteInput) =>
    env.useMockApi
      ? mockApi.createRoute(input)
      : apiRequest<DriverRoute>('/routes', { method: 'POST', body: input }),
};

export const tripsApi = {
  list: () => (env.useMockApi ? mockApi.listTrips() : apiRequest<Trip[]>('/trips')),
};
