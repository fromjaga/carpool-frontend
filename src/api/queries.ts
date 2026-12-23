import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authApi, ridesApi, routesApi, tripsApi } from './endpoints';
import type { CreateDriverRouteInput, RideSearchInput, UserRole } from './types';

export const queryKeys = {
  rides: (input: RideSearchInput | null) => ['rides', input] as const,
  trips: ['trips'] as const,
};

export function useRequestOtp() {
  return useMutation({ mutationFn: (phone: string) => authApi.requestOtp(phone) });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: (v: { phone: string; code: string; role: UserRole }) =>
      authApi.verifyOtp(v.phone, v.code, v.role),
  });
}

export function useRideSearch(input: RideSearchInput | null) {
  return useQuery({
    queryKey: queryKeys.rides(input),
    queryFn: () => ridesApi.search(input!),
    enabled: input !== null,
  });
}

export function useCreateRoute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateDriverRouteInput) => routesApi.create(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.trips }),
  });
}

export function useTrips() {
  return useQuery({ queryKey: queryKeys.trips, queryFn: tripsApi.list });
}
