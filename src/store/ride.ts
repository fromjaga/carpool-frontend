import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Coordinates, Place, RideMatch } from '@/api/types';

// Зорчигчийн нэг аяллын хайлтын урсгал: нүүр → жолооч сонгох → хүсэлт → хүлээх.
interface RideState {
  pickup: Coordinates | null;
  dropoff: Place | null;
  /** Татгалзсан / хугацаа дууссан маршрутуудыг дахин санал болгохгүй. */
  excludedRouteIds: string[];
  selected: RideMatch | null;
  setSearch: (pickup: Coordinates, dropoff: Place) => void;
  select: (match: RideMatch | null) => void;
  exclude: (routeId: string) => void;
  reset: () => void;
}

export const useRideStore = create<RideState>((set) => ({
  pickup: null,
  dropoff: null,
  excludedRouteIds: [],
  selected: null,
  setSearch: (pickup, dropoff) => set({ pickup, dropoff, excludedRouteIds: [], selected: null }),
  select: (selected) => set({ selected }),
  exclude: (routeId) => set((s) => ({ excludedRouteIds: [...s.excludedRouteIds, routeId] })),
  reset: () => set({ pickup: null, dropoff: null, excludedRouteIds: [], selected: null }),
}));

// Хадгалсан газар (Гэр, Ажил) — төхөөрөмж дээр хадгална.
export type SavedPlaceKey = 'home' | 'work';

interface SavedPlacesState {
  places: Partial<Record<SavedPlaceKey, Place>>;
  save: (key: SavedPlaceKey, place: Place) => void;
}

export const useSavedPlaces = create<SavedPlacesState>()(
  persist(
    (set) => ({
      places: {},
      save: (key, place) => set((s) => ({ places: { ...s.places, [key]: place } })),
    }),
    { name: 'zamdaa-saved-places', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
