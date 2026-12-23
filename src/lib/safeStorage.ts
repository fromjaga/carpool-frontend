import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StateStorage } from 'zustand/middleware';

// Вэбийн sandbox iframe (жишээ нь claude.ai artifact) дотор localStorage байхгүй эсвэл алдаа
// шиддэг. Тиймээс бүх хадгалалтыг try/catch-аар ороож, ажиллахгүй бол санах ойд хадгална.
const memory = new Map<string, string>();

export const safeStorage: StateStorage = {
  async getItem(key) {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ?? memory.get(key) ?? null;
    } catch {
      return memory.get(key) ?? null;
    }
  },
  async setItem(key, value) {
    memory.set(key, value);
    try {
      await AsyncStorage.setItem(key, value);
    } catch {
      // санах ойд л үлдэнэ
    }
  },
  async removeItem(key) {
    memory.delete(key);
    try {
      await AsyncStorage.removeItem(key);
    } catch {
      // үл тоомсорлоно
    }
  },
};
