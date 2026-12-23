import { env } from '@/config/env';

import { apiRequest } from './client';
import { mockApi } from './mock';
import { requireSupabase } from './supabase';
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
// Нэвтрэлт: Supabase Auth-ийн утас + SMS OTP.
export const authApi = {
  requestOtp: async (phone: string): Promise<void> => {
    if (env.useMockApi) return mockApi.requestOtp(phone);
    const { error } = await requireSupabase().auth.signInWithOtp({ phone });
    if (error) throw error;
  },

  verifyOtp: async (phone: string, code: string, role: UserRole): Promise<Session> => {
    if (env.useMockApi) return mockApi.verifyOtp(phone, code, role);
    const { data, error } = await requireSupabase().auth.verifyOtp({
      phone,
      token: code,
      type: 'sms',
    });
    if (error) throw error;
    if (!data.session || !data.user) throw new Error('Сесс үүссэнгүй');
    // TODO: role-ийг бэкендийн profiles хүснэгтээс авах.
    return {
      accessToken: data.session.access_token,
      user: { id: data.user.id, phone: data.user.phone ?? phone, role },
    };
  },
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
