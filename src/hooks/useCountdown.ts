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

/** Дизайны шийдвэр: хүсэлтийн хугацаа. */
export const PASSENGER_REQUEST_SEC = 120;
export const DRIVER_REQUEST_SEC = 45;
