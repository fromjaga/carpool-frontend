import type { ReactNode } from 'react';

// Native (iOS/Android/таблет) дээр хүрээ хэрэггүй.
export function PhoneFrame({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
