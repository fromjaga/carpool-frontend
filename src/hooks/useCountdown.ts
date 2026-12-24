import { useEffect, useState } from 'react';

/** startIso-оос эхлэн durationSec секундийн тоолуур. Үлдсэн секундыг буцаана (0 хүртэл). */
export function useCountdown(startIso: string | undefined, durationSec: number): number {
  const calc = () => {
    if (!startIso) return durationSec;
    const elapsed = (Date.now() - new Date(startIso).getTime()) / 1000;
    return Math.max(0, Math.ceil(durationSec - elapsed));
  };
  const [remaining, setRemaining] = useState(calc);

  useEffect(() => {
    const tick = () => {
      if (!startIso) return;
      const elapsed = (Date.now() - new Date(startIso).getTime()) / 1000;
      setRemaining(Math.max(0, Math.ceil(durationSec - elapsed)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [startIso, durationSec]);

  return remaining;
}

export const formatMmSs = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

/**
 * Хүсэлтийн хугацааг бэкенд шийднэ (0006: 10 мин, дараа нь expired).
 * Жолоочид trip_bookings.expires_at ирнэ; зорчигчид created_at + энэ хугацаа.
 */
export const REQUEST_TIMEOUT_SEC = 10 * 60;

/** expires_at хүртэл үлдсэн секунд (null бол created_at + REQUEST_TIMEOUT_SEC). */
export function useExpiryCountdown(createdAt: string, expiresAt?: string | null): number {
  const start = expiresAt
    ? new Date(new Date(expiresAt).getTime() - REQUEST_TIMEOUT_SEC * 1000).toISOString()
    : createdAt;
  return useCountdown(start, REQUEST_TIMEOUT_SEC);
}
