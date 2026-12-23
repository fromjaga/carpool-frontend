import { create } from 'zustand';

import type { PaymentMethod } from '@/api/types';

// Захиалга бүрд зорчигчийн сонгосон төлбөрийн хэлбэр.
// TODO(backend): bookings.payment_method багана нэмэгдмэгц тэндээс уншина. Одоогоор санах ойд.
interface PaymentChoiceState {
  methods: Record<string, PaymentMethod>;
  setMethod: (bookingId: string, method: PaymentMethod) => void;
}

export const usePaymentChoiceStore = create<PaymentChoiceState>((set) => ({
  methods: {},
  setMethod: (bookingId, method) =>
    set((s) => ({ methods: { ...s.methods, [bookingId]: method } })),
}));
